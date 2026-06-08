<?php

declare(strict_types=1);

namespace Cumulus;

use Cumulus\Exception\ApiException;
use Cumulus\Exception\NetworkException;
use Cumulus\Exception\RateLimitException;
use Cumulus\Exception\ValidationException;

/**
 * Client for the Cumulus Cloud Cost & Architecture Planner API.
 *
 * Uses ext-curl by default (no Composer HTTP dependency). For testing or to
 * plug in a PSR-18 client, inject a $transport callable:
 *
 *   fn(string $method, string $url, array $headers, ?string $body): array
 *     => ['status' => int, 'headers' => array<string,string>, 'body' => string]
 *
 * Example:
 *
 *   $cumulus = new \Cumulus\CumulusClient(baseUrl: 'https://cumulus.example.com');
 *   $estimate = $cumulus->estimate([
 *       'fields'     => ['registered' => 1_000_000, 'mau' => 400_000, 'dau' => 120_000, 'region' => 'use1'],
 *       'components' => [['type' => 'api', 'proc' => 40, 'ram' => 4]],
 *       'databases'  => [['engine' => 'postgresql', 'size' => 500]],
 *   ], horizonMonths: 12);
 *   echo $estimate['summary']['monthly_net'];
 */
final class CumulusClient
{
    private string $baseUrl;

    private string $basePath;

    /** @var array<string, string> */
    private array $headers;

    private float $timeout;

    private int $retries;

    /** @var (callable(string,string,array,?string):array)|null */
    private $transport;

    /**
     * @param  array<string, string>  $headers  sent on every request (e.g. Authorization)
     * @param  (callable(string,string,array,?string):array)|null  $transport  custom transport (defaults to cURL)
     */
    public function __construct(
        string $baseUrl,
        string $basePath = '/cloud-planner/api',
        array $headers = [],
        float $timeout = 30.0,
        int $retries = 0,
        ?callable $transport = null,
    ) {
        if ($baseUrl === '') {
            throw new \InvalidArgumentException('baseUrl is required');
        }

        $this->baseUrl = rtrim($baseUrl, '/');
        $this->basePath = '/'.trim($basePath, '/');
        $this->headers = $headers;
        $this->timeout = $timeout;
        $this->retries = max(0, $retries);
        $this->transport = $transport;
    }

    /**
     * Price a workload. Returns the structured estimate (the `data` payload).
     *
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function estimate(array $payload, ?int $horizonMonths = null): array
    {
        if ($horizonMonths !== null) {
            $payload['horizon_months'] = $horizonMonths;
        }

        $result = $this->request('POST', '/estimate', $payload);

        return $result['data'] ?? $result;
    }

    /**
     * Fetch the pricing catalog used to build selectors.
     *
     * @return array<string, mixed>
     */
    public function catalog(): array
    {
        return $this->request('GET', '/catalog', null);
    }

    /**
     * @param  array<string, mixed>|null  $body
     * @return array<string, mixed>
     */
    private function request(string $method, string $path, ?array $body): array
    {
        $url = $this->baseUrl.$this->basePath.$path;
        $payload = $body !== null ? (string) json_encode($body) : null;

        $headers = ['Accept' => 'application/json'] + $this->headers;
        if ($payload !== null) {
            $headers['Content-Type'] = 'application/json';
        }

        $attempt = 0;
        while (true) {
            try {
                $response = $this->send($method, $url, $headers, $payload);
            } catch (NetworkException $e) {
                if ($attempt < $this->retries) {
                    $this->backoff($attempt++, null);

                    continue;
                }
                throw $e;
            }

            $status = $response['status'];

            if ($status >= 200 && $status < 300) {
                return $this->parse($response['body'], $status);
            }

            if (($status === 429 || $status >= 500) && $attempt < $this->retries) {
                $this->backoff($attempt++, $response['headers']['retry-after'] ?? null);

                continue;
            }

            throw $this->toException($status, $response['body'], $response['headers'] ?? [], $url);
        }
    }

    /**
     * @param  array<string, string>  $headers
     * @return array{status:int, headers:array<string,string>, body:string}
     */
    private function send(string $method, string $url, array $headers, ?string $body): array
    {
        if ($this->transport !== null) {
            /** @var array{status:int, headers:array<string,string>, body:string} $r */
            $r = ($this->transport)($method, $url, $headers, $body);

            return $r;
        }

        return $this->curl($method, $url, $headers, $body);
    }

    /**
     * @param  array<string, string>  $headers
     * @return array{status:int, headers:array<string,string>, body:string}
     */
    private function curl(string $method, string $url, array $headers, ?string $body): array
    {
        $ch = curl_init($url);
        if ($ch === false) {
            throw new NetworkException("Failed to initialise cURL for {$url}");
        }

        $headerLines = [];
        foreach ($headers as $name => $value) {
            $headerLines[] = "{$name}: {$value}";
        }

        curl_setopt_array($ch, [
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HEADER => true,
            CURLOPT_TIMEOUT => (int) ceil($this->timeout),
            CURLOPT_HTTPHEADER => $headerLines,
        ]);
        if ($body !== null) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
        }

        $raw = curl_exec($ch);
        if ($raw === false) {
            $err = curl_error($ch);
            curl_close($ch);
            throw new NetworkException("Request to {$url} failed: {$err}");
        }

        $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        $headerSize = (int) curl_getinfo($ch, CURLINFO_HEADER_SIZE);
        curl_close($ch);

        $rawHeaders = substr((string) $raw, 0, $headerSize);
        $responseBody = substr((string) $raw, $headerSize);

        return [
            'status' => $status,
            'headers' => $this->parseHeaders($rawHeaders),
            'body' => $responseBody,
        ];
    }

    /**
     * @return array<string, string>
     */
    private function parseHeaders(string $raw): array
    {
        $headers = [];
        // Use the last header block (in case of redirects/100-continue).
        $blocks = preg_split("/\r?\n\r?\n/", trim($raw)) ?: [];
        $last = (string) end($blocks);
        foreach (preg_split("/\r?\n/", $last) ?: [] as $line) {
            $pos = strpos($line, ':');
            if ($pos !== false) {
                $headers[strtolower(trim(substr($line, 0, $pos)))] = trim(substr($line, $pos + 1));
            }
        }

        return $headers;
    }

    /**
     * @return array<string, mixed>
     */
    private function parse(string $raw, int $status): array
    {
        if ($raw === '') {
            return [];
        }
        $decoded = json_decode($raw, true);
        if (! is_array($decoded)) {
            throw new ApiException('Failed to parse JSON response.', $status, $raw);
        }

        return $decoded;
    }

    /**
     * @param  array<string, string>  $headers
     */
    private function toException(int $status, string $raw, array $headers, string $url): ApiException
    {
        $body = $raw !== '' ? json_decode($raw, true) : null;
        $message = is_array($body) && isset($body['message'])
            ? (string) $body['message']
            : "Cumulus API error {$status} for {$url}";

        if ($status === 422) {
            $errors = is_array($body) && isset($body['errors']) && is_array($body['errors']) ? $body['errors'] : [];

            return new ValidationException($message, $status, $body, $errors);
        }

        if ($status === 429) {
            return new RateLimitException($message, $status, $body, $this->retryAfterSeconds($headers['retry-after'] ?? null));
        }

        return new ApiException($message, $status, $body);
    }

    private function backoff(int $attempt, ?string $retryAfter): void
    {
        $delay = $this->retryAfterSeconds($retryAfter);
        if ($delay === null) {
            $delay = (float) min(2 ** $attempt, 8);
        }
        usleep((int) ($delay * 1_000_000));
    }

    private function retryAfterSeconds(?string $value): ?float
    {
        if ($value === null || ! is_numeric($value)) {
            return null;
        }

        return (float) $value;
    }
}

<?php

declare(strict_types=1);

namespace Cumulus\Exception;

/** A 429 — rate limit exceeded. */
class RateLimitException extends ApiException
{
    public function __construct(string $message, int $status, mixed $body = null, public readonly ?float $retryAfter = null)
    {
        parent::__construct($message, $status, $body);
    }
}

<?php

declare(strict_types=1);

namespace Cumulus\Exception;

/** A 422 — the workload payload failed validation. */
class ValidationException extends ApiException
{
    /**
     * @param  array<string, string[]>  $errors  field-keyed validation messages
     */
    public function __construct(string $message, int $status, mixed $body = null, public readonly array $errors = [])
    {
        parent::__construct($message, $status, $body);
    }
}

<?php

declare(strict_types=1);

namespace Cumulus\Exception;

/** A non-2xx response from the API. */
class ApiException extends CumulusException
{
    /**
     * @param  mixed  $body  parsed response body, if any
     */
    public function __construct(string $message, public readonly int $status, public readonly mixed $body = null)
    {
        parent::__construct($message);
    }
}

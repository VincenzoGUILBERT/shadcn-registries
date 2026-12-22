<?php

declare(strict_types=1);

namespace App\Studio;

/**
 * Exclusive use of a draft. Released by the system if the process dies.
 */
final class DraftLock
{
    /**
     * @param  resource  $handle
     */
    private function __construct(private $handle) {}

    public static function acquire(Draft $draft): ?self
    {
        $handle = fopen("{$draft->path}/.lock", 'c');

        return $handle !== false && flock($handle, LOCK_EX | LOCK_NB) ? new self($handle) : null;
    }

    public function release(): void
    {
        if (is_resource($this->handle)) {
            flock($this->handle, LOCK_UN);
            fclose($this->handle);
        }
    }

    public function __destruct()
    {
        $this->release();
    }
}

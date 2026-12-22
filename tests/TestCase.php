<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    public function beforeApplicationDestroyedCallback(callable $callback): void
    {
        $this->beforeApplicationDestroyed($callback);
    }
}

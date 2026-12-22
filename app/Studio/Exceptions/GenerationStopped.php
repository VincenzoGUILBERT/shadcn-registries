<?php

declare(strict_types=1);

namespace App\Studio\Exceptions;

use RuntimeException;

/**
 * Thrown by the event sink when nobody listens any more.
 */
final class GenerationStopped extends RuntimeException {}

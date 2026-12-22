<?php

declare(strict_types=1);

namespace App\Studio\Exceptions;

use RuntimeException;

/**
 * An action the studio refuses. The message is meant for the user.
 */
final class StudioException extends RuntimeException {}

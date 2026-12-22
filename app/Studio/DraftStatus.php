<?php

declare(strict_types=1);

namespace App\Studio;

enum DraftStatus: string
{
    /** Created, nothing sent to Claude yet. */
    case New = 'new';
    case Generating = 'generating';
    /** The last validation found no error. */
    case Ready = 'ready';
    /** The last validation found errors. */
    case Failing = 'failing';
    /** Interrupted by the user, or before a component was written. */
    case Stopped = 'stopped';
    /** The Claude API could not answer. */
    case Error = 'error';
}

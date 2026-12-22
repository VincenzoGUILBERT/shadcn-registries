import { Link, usePage } from '@inertiajs/react';
import { Fragment } from 'react';

import { urls } from '@/lib/urls';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/registry/base/ui/breadcrumb';
import type { ItemDetail, RegistrySummary } from '@/types/registry';

interface Crumb {
    label: string;
    href?: string;
    mono?: boolean;
}

function crumbsFor(
    component: string,
    { registry, item }: { registry?: RegistrySummary; item?: ItemDetail },
): Crumb[] {
    if (!registry) {
        const label = component.split('/')[0];

        return label === 'overview'
            ? [{ label: 'Registries' }]
            : [{ label: label.charAt(0).toUpperCase() + label.slice(1) }];
    }

    const root: Crumb = {
        label: registry.namespace,
        href: urls.registry(registry.name),
        mono: true,
    };

    if (item) {
        return [
            root,
            { label: item.category },
            { label: item.name, mono: true },
        ];
    }

    return component.startsWith('tokens/')
        ? [root, { label: 'Tokens' }]
        : [{ ...root, href: undefined }];
}

export function Breadcrumbs() {
    const { component, props } = usePage<{
        registry?: RegistrySummary;
        item?: ItemDetail;
    }>();
    const crumbs = crumbsFor(component, props);

    return (
        <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex-nowrap text-xs sm:gap-1.5">
                {crumbs.map(({ label, href, mono }, index) => {
                    const className = `truncate ${mono ? 'font-mono' : ''}`;

                    return (
                        <Fragment key={label}>
                            {index > 0 && <BreadcrumbSeparator />}
                            <BreadcrumbItem className="min-w-0">
                                {index === crumbs.length - 1 ? (
                                    <BreadcrumbPage className={className}>
                                        {label}
                                    </BreadcrumbPage>
                                ) : href ? (
                                    <BreadcrumbLink
                                        className={className}
                                        render={<Link href={href} />}
                                    >
                                        {label}
                                    </BreadcrumbLink>
                                ) : (
                                    <span className={className}>{label}</span>
                                )}
                            </BreadcrumbItem>
                        </Fragment>
                    );
                })}
            </BreadcrumbList>
        </Breadcrumb>
    );
}

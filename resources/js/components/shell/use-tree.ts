import type { KeyboardEvent } from 'react';
import { useRef, useState } from 'react';

export interface TreeNode {
    id: string;
    level: number;
    /** Null for leaves. */
    expanded: boolean | null;
    parentId: string | null;
    href: string | null;
}

interface TreeOptions<T extends TreeNode> {
    /** Visible nodes, in display order. */
    nodes: T[];
    activeId: string | null;
    onToggle: (node: T, expanded: boolean) => void;
    onOpen: (node: T) => void;
}

/** Roving focus and arrow keys for a flat list rendered as an ARIA tree. */
export function useTree<T extends TreeNode>({
    nodes,
    activeId,
    onToggle,
    onOpen,
}: TreeOptions<T>) {
    const treeRef = useRef<HTMLDivElement>(null);
    const [focusedId, setFocusedId] = useState<string | null>(null);
    const isVisible = (id: string | null) =>
        id !== null && nodes.some((node) => node.id === id);
    const tabStop = isVisible(focusedId)
        ? focusedId
        : isVisible(activeId)
          ? activeId
          : nodes[0]?.id;

    const focusNode = (node: T | undefined) => {
        if (!node) {
            return;
        }

        setFocusedId(node.id);
        treeRef.current
            ?.querySelector<HTMLElement>(`[data-node="${CSS.escape(node.id)}"]`)
            ?.focus();
    };

    const onKeyDown = (event: KeyboardEvent, node: T) => {
        const index = nodes.indexOf(node);

        const actions: Record<string, () => void> = {
            ArrowDown: () => focusNode(nodes[index + 1]),
            ArrowUp: () => focusNode(nodes[index - 1]),
            Home: () => focusNode(nodes[0]),
            End: () => focusNode(nodes.at(-1)),
            ArrowRight: () => {
                if (node.expanded === false) {
                    onToggle(node, true);
                } else if (node.expanded) {
                    focusNode(nodes[index + 1]);
                }
            },
            ArrowLeft: () => {
                if (node.expanded) {
                    onToggle(node, false);
                } else {
                    focusNode(
                        nodes.find((other) => other.id === node.parentId),
                    );
                }
            },
            Enter: () => onOpen(node),
            ' ': () => onOpen(node),
        };

        const action = actions[event.key];

        if (action && !event.metaKey && !event.ctrlKey && !event.altKey) {
            event.preventDefault();
            action();
        }
    };

    return {
        treeRef,
        focusFirst: () => focusNode(nodes[0]),
        nodeProps: (node: T) => ({
            role: 'treeitem' as const,
            'data-node': node.id,
            'aria-level': node.level,
            'aria-expanded': node.expanded ?? undefined,
            'aria-current':
                node.id === activeId ? ('page' as const) : undefined,
            tabIndex: node.id === tabStop ? 0 : -1,
            onFocus: () => setFocusedId(node.id),
            onKeyDown: (event: KeyboardEvent) => onKeyDown(event, node),
        }),
    };
}

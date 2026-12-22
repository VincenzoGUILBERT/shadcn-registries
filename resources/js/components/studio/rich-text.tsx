/** Renders the two marks Claude uses in short messages: `code` and **bold**. */
export function RichText({ text }: { text: string }) {
    return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/).map((part, index) => {
        if (index % 2 === 0) {
            return part;
        }

        return part.startsWith('`') ? (
            <code key={index} className="font-mono">
                {part.slice(1, -1)}
            </code>
        ) : (
            <strong key={index} className="font-medium">
                {part.slice(2, -2)}
            </strong>
        );
    });
}

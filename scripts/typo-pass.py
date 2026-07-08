import re

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    def replace_tokens(match):
        cls_str = match.group(0)
        tokens = cls_str.split()
        new_tokens = []
        for t in tokens:
            if t == 'text-[10px]':
                new_tokens.append('text-xs')
            elif t == 'text-xs':
                new_tokens.append('text-sm')
                new_tokens.append('md:text-xs')
            elif t == 'text-sm':
                new_tokens.append('text-base')
                new_tokens.append('md:text-sm')
            elif t == 'text-lg':
                new_tokens.append('text-xl')
                new_tokens.append('md:text-lg')
            else:
                new_tokens.append(t)
        
        # Remove duplicates while preserving order
        seen = set()
        unique_tokens = []
        for nt in new_tokens:
            if nt not in seen:
                seen.add(nt)
                unique_tokens.append(nt)
                
        return " ".join(unique_tokens)

    # Find all className="..." or className={`...`}
    # Actually, it's easier to just match the specific tokens outside of context?
    # No, matching any of these words using regex word boundaries:
    content = re.sub(r'(?<![:\-])\b(text-\[10px\]|text-xs|text-sm|text-lg)\b', replace_tokens, content)

    with open(filepath, 'w') as f:
        f.write(content)
    
    print(f"Processed {filepath}")

if __name__ == "__main__":
    process_file('src/app/(app)/page.tsx')
    process_file('src/components/chat/floating-chat.tsx')

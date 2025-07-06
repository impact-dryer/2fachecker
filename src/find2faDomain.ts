export function find2faDomain(data: Record<string, any>, domain: string): string | null {

    for (const key in data) {

        if (domain === key || domain.endsWith('.' + key)) {
            return key;
        }
    }
    return null;
}

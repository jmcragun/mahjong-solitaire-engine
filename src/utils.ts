// Utility functions

/**
 * Shuffles an array in place using Fisher-Yates algorithm
 */
export function shuffle<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

/**
 * Safely gets an element by ID with type checking
 */
export function getElement<T extends HTMLElement>(id: string): T | null {
    return document.getElementById(id) as T | null;
}

/**
 * Safely queries a single element with type checking
 */
export function querySelector<T extends Element>(selector: string): T | null {
    return document.querySelector(selector) as T | null;
}

/**
 * Sets text content of an element if it exists
 */
export function setText(id: string, text: string): void {
    const element = getElement(id);
    if (element) {
        element.textContent = text;
    }
}

/**
 * Creates a deep copy of an object
 */
export function deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
}

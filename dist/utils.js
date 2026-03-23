// Utility functions
/**
 * Shuffles an array in place using Fisher-Yates algorithm
 */
export function shuffle(array) {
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
export function getElement(id) {
    return document.getElementById(id);
}
/**
 * Safely queries a single element with type checking
 */
export function querySelector(selector) {
    return document.querySelector(selector);
}
/**
 * Sets text content of an element if it exists
 */
export function setText(id, text) {
    const element = getElement(id);
    if (element) {
        element.textContent = text;
    }
}
/**
 * Creates a deep copy of an object
 */
export function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

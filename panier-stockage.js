const panierPrices = Object.freeze({
    "30x40": 30,
    "50x70": 50,
    "30x20": 30,
    "60x40": 50
});
const panierFormatLabels = Object.freeze({
    "30x40": "30 × 40 cm",
    "50x70": "50 × 70 cm",
    "30x20": "30 × 20 cm",
    "60x40": "60 × 40 cm"
});
const panierStorageKey = "mathieu-vandon-panier";
const panierTabPrefix = "mathieu-vandon-panier:";

function isValidCartItem(item) {
    return item !== null
        && Number.isInteger(item.photo)
        && item.photo >= 1
        && item.photo <= 24
        && typeof item.title === "string"
        && Object.prototype.hasOwnProperty.call(panierPrices, item.format)
        && item.price === panierPrices[item.format]
        && Number.isInteger(item.quantity)
        && item.quantity > 0;
}

function parseCart(serializedCart) {
    let cart;
    try {
        cart = JSON.parse(serializedCart);
    } catch (error) {
        throw new Error("Les données enregistrées du panier sont illisibles.");
    }

    if (!Array.isArray(cart) || !cart.every(isValidCartItem)) {
        throw new Error("Les données enregistrées du panier sont invalides.");
    }

    return cart;
}

function readCart() {
    if (window.name.startsWith(panierTabPrefix)) {
        return parseCart(window.name.slice(panierTabPrefix.length));
    }

    let serializedCart;
    try {
        serializedCart = localStorage.getItem(panierStorageKey);
    } catch (error) {
        return [];
    }

    return serializedCart === null ? [] : parseCart(serializedCart);
}

function saveCart(cart) {
    if (!Array.isArray(cart) || !cart.every(isValidCartItem)) {
        throw new Error("Impossible d’enregistrer un panier au format invalide.");
    }

    const serializedCart = JSON.stringify(cart);
    let saved = false;

    try {
        localStorage.setItem(panierStorageKey, serializedCart);
        saved = true;
    } catch (error) {
        // The tab-scoped fallback below also supports browsers that isolate file:// storage.
    }

    try {
        window.name = panierTabPrefix + serializedCart;
        saved = true;
    } catch (error) {
        // Keep localStorage as a fallback where window.name is unavailable.
    }

    if (!saved) {
        throw new Error("Le navigateur ne permet pas de conserver le panier.");
    }
}

window.panierStorage = Object.freeze({
    prices: panierPrices,
    formatLabels: panierFormatLabels,
    read: readCart,
    save: saveCart
});

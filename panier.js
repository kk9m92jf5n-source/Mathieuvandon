const cartLines = document.querySelector("#lignes-panier");
const emptyCartMessage = document.querySelector("#panier-vide");
const cartSummary = document.querySelector("#resume-panier");
const cartTotal = document.querySelector("#total-panier");
const cartError = document.querySelector("#erreur-panier");
const paymentLink = document.querySelector("#lien-paiement");

function showCartError(message) {
    cartError.textContent = message;
    cartError.hidden = false;
    cartSummary.hidden = true;
    emptyCartMessage.hidden = true;
    paymentLink.hidden = true;
    cartLines.replaceChildren();
}

function renderCart(cart) {
    const fragment = document.createDocumentFragment();
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price * item.quantity;

        const row = document.createElement("article");
        row.className = "ligne-panier";

        const imageLink = document.createElement("a");
        imageLink.href = `produit.html?photo=${item.photo}`;
        const image = document.createElement("img");
        image.src = `images/image%20(${item.photo}).jpg`;
        image.alt = item.title;
        imageLink.append(image);

        const details = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = item.title;
        const format = document.createElement("p");
        format.textContent = `${window.panierStorage.formatLabels[item.format]} — ${item.price} €`;
        const quantity = document.createElement("p");
        quantity.textContent = `Quantité : ${item.quantity}`;
        details.append(title, format, quantity);

        const removeButton = document.createElement("button");
        removeButton.className = "retirer-panier";
        removeButton.type = "button";
        removeButton.textContent = "Retirer";
        removeButton.addEventListener("click", () => removeCartItem(index));

        row.append(imageLink, details, removeButton);
        fragment.append(row);
    });

    cartLines.replaceChildren(fragment);
    emptyCartMessage.hidden = cart.length > 0;
    cartSummary.hidden = cart.length === 0;
    paymentLink.hidden = cart.length === 0;
    cartTotal.textContent = `${total} €`;
}

function removeCartItem(index) {
    let cart;
    try {
        cart = window.panierStorage.read();
    } catch (error) {
        showCartError(error.message);
        return;
    }

    if (!Number.isInteger(index) || index < 0 || index >= cart.length) {
        showCartError("Impossible de retrouver cet article dans le panier.");
        return;
    }

    cart.splice(index, 1);
    try {
        window.panierStorage.save(cart);
    } catch (error) {
        showCartError(error.message);
        return;
    }

    renderCart(cart);
    window.dispatchEvent(new Event("panier-change"));
}

try {
    renderCart(window.panierStorage.read());
} catch (error) {
    showCartError(error.message);
}

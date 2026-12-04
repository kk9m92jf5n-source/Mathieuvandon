const checkoutError = document.querySelector("#erreur-commande");
const emptyCheckoutMessage = document.querySelector("#commande-vide");
const checkoutSummary = document.querySelector("#recapitulatif-commande");
const checkoutItems = document.querySelector("#articles-commande");
const checkoutTotal = document.querySelector("#total-commande");
const checkoutOptions = document.querySelector("#options-commande");
const checkoutForm = document.querySelector("#formulaire-commande");
const deliveryFields = document.querySelector("#champs-livraison");
const pickupFields = document.querySelector("#champs-main-propre");
const orderStatus = document.querySelector("#statut-commande");
const orderEmailLink = document.querySelector("#lien-email-commande");

function showCheckoutError(message) {
    checkoutError.textContent = message;
    checkoutError.hidden = false;
    emptyCheckoutMessage.hidden = true;
    checkoutSummary.hidden = true;
    checkoutOptions.hidden = true;
}

function renderOrderSummary(cart) {
    const fragment = document.createDocumentFragment();
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    cart.forEach((item) => {
        const row = document.createElement("article");
        row.className = "ligne-commande";

        const image = document.createElement("img");
        image.src = `images/image%20(${item.photo}).jpg`;
        image.alt = item.title;

        const details = document.createElement("div");
        const title = document.createElement("h4");
        title.textContent = item.title;
        const format = document.createElement("p");
        format.textContent = `${window.panierStorage.formatLabels[item.format]} — ${item.price} €`;
        const quantity = document.createElement("p");
        quantity.textContent = `Quantité : ${item.quantity}`;
        details.append(title, format, quantity);
        row.append(image, details);
        fragment.append(row);
    });

    checkoutItems.replaceChildren(fragment);
    checkoutTotal.textContent = `${total} €`;
    checkoutSummary.hidden = false;
    checkoutOptions.hidden = false;
}

function setFormMode(mode) {
    const isDelivery = mode === "livraison";
    deliveryFields.hidden = !isDelivery;
    pickupFields.hidden = isDelivery;
    deliveryFields.querySelectorAll("input").forEach((input) => {
        input.disabled = !isDelivery;
    });
    pickupFields.querySelectorAll("textarea").forEach((textarea) => {
        textarea.disabled = isDelivery;
    });
}

function buildOrderEmail(cart, formData) {
    const mode = formData.get("mode-remise");
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const lines = [
        "Bonjour Mathieu,",
        "",
        mode === "livraison" ? "Je souhaite une livraison à domicile." : "Je souhaite une remise en main propre.",
        `Nom : ${formData.get("nom")}`,
        `E-mail : ${formData.get("email")}`,
        `Téléphone : ${formData.get("telephone")}`
    ];

    if (mode === "livraison") {
        lines.push(
            `Adresse : ${formData.get("adresse")}`,
            `Code postal : ${formData.get("code-postal")}`,
            `Ville : ${formData.get("ville")}`
        );
    } else {
        lines.push("", "Message :", formData.get("message"));
    }

    lines.push("", "Articles :", ...cart.map((item) =>
        `- ${item.title}, ${window.panierStorage.formatLabels[item.format]}, quantité ${item.quantity} : ${item.price * item.quantity} €`
    ), "", `Total des articles (hors livraison) : ${total} €`);

    return `mailto:mvandon@yahoo.com?subject=${encodeURIComponent("Demande de commande photo")}&body=${encodeURIComponent(lines.join("\n"))}`;
}

document.querySelectorAll('input[name="mode-remise"]').forEach((input) => {
    input.addEventListener("change", () => setFormMode(input.value));
});

checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    let cart;
    try {
        cart = window.panierStorage.read();
    } catch (error) {
        showCheckoutError(error.message);
        return;
    }

    if (cart.length === 0) {
        showCheckoutError("Le panier est vide. Ajoute au moins une photo avant de continuer.");
        return;
    }

    const formData = new FormData(checkoutForm);
    orderEmailLink.href = buildOrderEmail(cart, formData);
    orderEmailLink.hidden = false;
    orderStatus.textContent = "Ta demande est prête. Clique sur le lien ci-dessous pour l’envoyer depuis ton application e-mail.";
    orderStatus.hidden = false;
});

try {
    const cart = window.panierStorage.read();
    if (cart.length === 0) {
        emptyCheckoutMessage.hidden = false;
    } else {
        renderOrderSummary(cart);
        setFormMode("livraison");
    }
} catch (error) {
    showCheckoutError(error.message);
}

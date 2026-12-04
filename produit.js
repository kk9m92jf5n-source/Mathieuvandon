const photoNumber = Number(new URLSearchParams(window.location.search).get("photo"));
const productContent = document.querySelector("#contenu-produit");
const productError = document.querySelector("#erreur-produit");
const standardFormats = [
    { value: "30x40", label: "30 × 40 cm" },
    { value: "50x70", label: "50 × 70 cm" }
];
const narrowFormats = [
    { value: "30x20", label: "30 × 20 cm" },
    { value: "60x40", label: "60 × 40 cm" }
];
const narrowPhotoNumbers = new Set([4, 12, 21, 23]);
const productNames = {
    1: "Praia 02",
    2: "Praia 06",
    3: "Praia 01",
    4: "Praia 03",
    5: "Centro 01",
    6: "Centro 02",
    7: "Patagonia 02",
    8: "Patagonia 01",
    9: "Altiplano 10",
    10: "Altiplano 09",
    11: "Altiplano 01",
    12: "Altiplano 02",
    13: "Altiplano 03",
    14: "Altiplano 07",
    15: "Altiplano 06",
    16: "Altiplano 04",
    17: "Altiplano 05",
    18: "Praia 04",
    19: "Praia 08",
    20: "MAC Niteroi 01",
    21: "MAC Niteroi 02",
    22: "Altiplano 08",
    23: "Praia 07",
    24: "Praia 05"
};

if (!Number.isInteger(photoNumber) || photoNumber < 1 || photoNumber > 24 || !productNames[photoNumber]) {
    productContent.hidden = true;
    productError.hidden = false;
} else {
    const productImage = document.querySelector("#image-produit");
    const productTitle = document.querySelector("#titre-produit");
    const priceDisplay = document.querySelector("#prix-produit");
    const cartButton = document.querySelector("#ajouter-au-panier");
    const cartMessage = document.querySelector("#message-panier");
    const productName = productNames[photoNumber];
    const availableFormats = narrowPhotoNumbers.has(photoNumber) ? narrowFormats : standardFormats;
    const formatOptions = document.querySelectorAll(".format-option");

    formatOptions.forEach((option, index) => {
        const format = availableFormats[index];
        const input = option.querySelector('input[name="format"]');
        input.value = format.value;
        option.querySelector("span").textContent =
            `${format.label} — ${window.panierStorage.prices[format.value]} €`;
    });
    const selectedFormatInputs = document.querySelectorAll('input[name="format"]');

    function sizeImageBorder() {
        const imageLength = Math.max(productImage.clientWidth, productImage.clientHeight);

        if (imageLength > 0) {
            productImage.style.borderWidth = `${imageLength / 30}px`;
        }
    }

    productImage.addEventListener("load", sizeImageBorder, { once: true });
    window.addEventListener("resize", sizeImageBorder);
    const imageFrameObserver = new ResizeObserver(sizeImageBorder);
    imageFrameObserver.observe(document.querySelector(".produit-image-frame"));
    productImage.src = `images/image%20(${photoNumber}).jpg`;
    productImage.alt = productName;
    productTitle.textContent = productName;
    document.title = `${productName} — Mathieu Vandon`;

    if (productImage.complete && productImage.naturalWidth > 0) {
        sizeImageBorder();
    }

    function updatePrice() {
        const selectedFormat = document.querySelector('input[name="format"]:checked');
        priceDisplay.textContent = `${window.panierStorage.prices[selectedFormat.value]} €`;
    }

    function showCartMessage(text, isError) {
        cartMessage.replaceChildren(document.createTextNode(text));
        cartMessage.classList.toggle("message-panier-erreur", isError);
        if (!isError) {
            const cartLink = document.createElement("a");
            cartLink.href = "panier.html";
            cartLink.textContent = " Voir le panier";
            cartMessage.append(cartLink);
        }
        cartMessage.hidden = false;
    }

    selectedFormatInputs.forEach((input) => {
        input.addEventListener("change", updatePrice);
    });

    cartButton.addEventListener("click", () => {
        const selectedFormat = document.querySelector('input[name="format"]:checked');
        const item = {
            photo: photoNumber,
            title: productName,
            format: selectedFormat.value,
            price: window.panierStorage.prices[selectedFormat.value],
            quantity: 1
        };
        let cart;

        try {
            cart = window.panierStorage.read();
        } catch (error) {
            showCartMessage(error.message, true);
            return;
        }

        const existingItem = cart.find((cartItem) =>
            cartItem.photo === item.photo && cartItem.format === item.format
        );
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push(item);
        }

        try {
            window.panierStorage.save(cart);
        } catch (error) {
            showCartMessage(error.message, true);
            return;
        }

        showCartMessage("Produit ajouté au panier.", false);
        window.dispatchEvent(new Event("panier-change"));
    });

    updatePrice();
}

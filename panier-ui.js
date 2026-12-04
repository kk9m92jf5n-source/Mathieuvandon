const cartLinks = document.querySelectorAll(".panier-lien");

function updateCartLinks() {
    if (cartLinks.length === 0) {
        return;
    }

    try {
        const hasItems = window.panierStorage.read().length > 0;
        cartLinks.forEach((link) => {
            link.hidden = !hasItems;
        });
    } catch (error) {
        cartLinks.forEach((link) => {
            link.hidden = false;
            link.title = `Le panier n’a pas pu être lu : ${error.message}`;
        });
    }
}

window.addEventListener("panier-change", updateCartLinks);
updateCartLinks();

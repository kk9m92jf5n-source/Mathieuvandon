const colissimoFee = Object.freeze({
    id: "frais-livraison-colissimo",
    name: "Livraison colissimo à domicile",
    price: 5.5,
    url: "https://kk9m92jf5n-source.github.io/Mathieuvandon/",
    description: "Livraison Colissimo à domicile.",
    maxQuantity: 1,
    shippable: false
});

window.initializeSnipcartShipping = (snipcart) => {
    const itemsApi = snipcart.api.cart.items;
    const feedbackMessage = document.querySelector("#message-panier");
    let reconciling = false;
    let queued = false;
    let reconcileAgain = false;

    function getCartItems() {
        const state = snipcart.store.getState();
        const items = state && state.cart && state.cart.items;
        if (!Array.isArray(items)) {
            throw new Error("Impossible de lire les articles du panier Snipcart.");
        }
        return items;
    }

    function scheduleReconciliation() {
        if (reconciling) {
            reconcileAgain = true;
            return;
        }
        if (queued) {
            return;
        }

        queued = true;
        window.setTimeout(() => {
            queued = false;
            reconcileCart().catch((error) => {
                console.error("La synchronisation des frais Colissimo a échoué.", error);
            });
        }, 0);
    }

    async function reconcileCart() {
        if (reconciling) {
            reconcileAgain = true;
            return;
        }

        reconciling = true;
        reconcileAgain = false;
        try {
            const items = getCartItems();
            const photoItems = items.filter((item) =>
                item && typeof item.id === "string" && item.id.startsWith("photo-")
            );
            const feeItems = items.filter((item) => item && item.id === colissimoFee.id);

            if (photoItems.length === 0) {
                for (const feeItem of feeItems) {
                    if (!feeItem.uniqueId) {
                        throw new Error("La ligne de livraison Snipcart n’a pas d’identifiant unique.");
                    }
                    await itemsApi.remove(feeItem.uniqueId);
                }
                return;
            }

            if (feeItems.length === 0) {
                await itemsApi.add({
                    ...colissimoFee,
                    quantity: 1
                });
                return;
            }

            const [feeItem, ...duplicateFees] = feeItems;
            if (feeItem.quantity !== 1) {
                if (!feeItem.uniqueId) {
                    throw new Error("La ligne de livraison Snipcart n’a pas d’identifiant unique.");
                }
                await itemsApi.update({
                    uniqueId: feeItem.uniqueId,
                    quantity: 1
                });
            }

            for (const duplicateFee of duplicateFees) {
                if (!duplicateFee.uniqueId) {
                    throw new Error("Une ligne de livraison Snipcart n’a pas d’identifiant unique.");
                }
                await itemsApi.remove(duplicateFee.uniqueId);
            }
        } finally {
            reconciling = false;
            if (reconcileAgain) {
                scheduleReconciliation();
            }
        }
    }

    snipcart.events.on("item.added", () => {
        if (feedbackMessage) {
            feedbackMessage.textContent = "Le panier a été mis à jour.";
            feedbackMessage.hidden = false;
        }
        scheduleReconciliation();
    });
    snipcart.events.on("item.updated", scheduleReconciliation);
    snipcart.store.subscribe(scheduleReconciliation);
    scheduleReconciliation();
};

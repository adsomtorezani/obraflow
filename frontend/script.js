// ============================================
// OBRAFLOW - JavaScript Principal
// ============================================

// Mensagem de boas-vindas no console
console.log("🏗️ ObraFlow carregado com sucesso!");
console.log("Sistema pronto para uso.");

// Quando a página carregar
document.addEventListener("DOMContentLoaded", function() {
    console.log("Página pronta!");

    // Pegar o botão "Nova Obra"
    const btnNovo = document.querySelector(".btn-novo");

    // Quando clicar no botão
    if (btnNovo) {
        btnNovo.addEventListener("click", function() {
            alert("🚧 Funcionalidade 'Nova Obra' em desenvolvimento!\n\nEm breve você poderá cadastrar obras aqui.");
        });
    }

    // Pegar os links do menu
    const linksMenu = document.querySelectorAll("nav ul li a");

    linksMenu.forEach(function(link) {
        link.addEventListener("click", function(evento) {
            evento.preventDefault(); // Não deixa a página recarregar

            // Remove a classe "active" de todos os links
            linksMenu.forEach(function(l) {
                l.classList.remove("active");
            });

            // Adiciona a classe "active" no link clicado
            this.classList.add("active");

            console.log("Menu clicado: " + this.textContent);
        });
    });
});

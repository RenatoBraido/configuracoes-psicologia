document.addEventListener('DOMContentLoaded', () => {
    // --- Selecionando os Elementos da Página ---
    const root = document.documentElement;
    const body = document.body;
    const form = document.querySelector('form');
    const inputsCor = document.querySelectorAll('input[name="cor"]');
    const inputCorCustomizada = document.querySelector('#cor-customizada');
    const modoEscuroCheckbox = document.querySelector('#modo-escuro');
    const inputsTipografia = document.querySelectorAll('input[name="tipografia"]');
    const inputsTamanhoTexto = document.querySelectorAll('input[name="tamanho_texto"]');
    const inputsIdioma = document.querySelectorAll('input[name="idioma"]');
    const logoInput = document.querySelector('#logo-upload');
    const logoPreviewSidebar = document.querySelector('#logo-preview');
    const logoPreviewUpload = document.querySelector('#logo-upload-preview');

    // --- Traduções ---
    const traducoes = {
        pt: {
            titulo: "Configurações",
            salvar: "Salvar Alterações",
            pacientes: "Pacientes",
            agenda: "Agenda",
            sessoes: "Sessões",
            financeiro: "Financeiro",
            documentos: "Documentos",
            relatorios: "Relatórios",
            configuracoes: "Configurações"
        },
        en: {
            titulo: "Settings",
            salvar: "Save Changes",
            pacientes: "Patients",
            agenda: "Schedule",
            sessoes: "Sessions",
            financeiro: "Finance",
            documentos: "Documents",
            relatorios: "Reports",
            configuracoes: "Settings"
        },
        es: {
            titulo: "Configuraciones",
            salvar: "Guardar Cambios",
            pacientes: "Pacientes",
            agenda: "Agenda",
            sessoes: "Sesiones",
            financeiro: "Finanzas",
            documentos: "Documentos",
            relatorios: "Informes",
            configuracoes: "Configuraciones"
        }
    };

    // --- Funções de Aplicação ---
    const aplicarCor = (cor) => {
        if (cor) root.style.setProperty('--cor-tema', cor);
    };
    const aplicarModoEscuro = (ativado) => {
        if (ativado) body.classList.add('dark-mode');
        else body.classList.remove('dark-mode');
    };
    const aplicarTipografia = (fonte) => {
        if (fonte) root.style.setProperty('--font-principal', `'${fonte}', sans-serif`);
    };
    const aplicarTamanhoTexto = (valor) => {
        if (!valor) return;
        let tamanho;
        if (valor === 'pequeno') tamanho = '14px';
        else if (valor === 'grande') tamanho = '18px';
        else tamanho = '16px';
        root.style.setProperty('--font-size', tamanho);
    };
    const aplicarIdioma = (lang) => {
        if (!lang) return;
        localStorage.setItem('idioma', lang);
        carregarTextos(lang);
    };

    // --- Atualizar textos conforme idioma ---
    function carregarTextos(lang) {
        const t = traducoes[lang];
        document.querySelector('.header h1').textContent = t.titulo;
        document.querySelector('button[type="submit"]').textContent = t.salvar;
        const links = document.querySelectorAll('.sidebar-nav a');
        links[0].textContent = t.pacientes;
        links[1].textContent = t.agenda;
        links[2].textContent = t.sessoes;
        links[3].textContent = t.financeiro;
        links[4].textContent = t.documentos;
        links[5].textContent = t.relatorios;
        links[6].textContent = t.configuracoes;
    }

    // --- Carregar Configurações Salvas ---
    const carregarConfiguracoesSalvas = () => {
        const corSalva = localStorage.getItem('corTema');
        if (corSalva) {
            aplicarCor(corSalva);
            const inputCorPadrao = document.querySelector(`input[name="cor"][value="${corSalva}"]`);
            if (inputCorPadrao) inputCorPadrao.checked = true;
            inputCorCustomizada.value = corSalva;
        }
        const modoEscuroSalvo = localStorage.getItem('modoEscuro') === 'true';
        aplicarModoEscuro(modoEscuroSalvo);
        modoEscuroCheckbox.checked = modoEscuroSalvo;
        const tipografiaSalva = localStorage.getItem('tipografia');
        if (tipografiaSalva) {
            aplicarTipografia(tipografiaSalva);
            document.querySelector(`input[name="tipografia"][value="${tipografiaSalva}"]`).checked = true;
        }
        const tamanhoTextoSalvo = localStorage.getItem('tamanho_texto');
        if (tamanhoTextoSalvo) {
            aplicarTamanhoTexto(tamanhoTextoSalvo);
            document.querySelector(`input[name="tamanho_texto"][value="${tamanhoTextoSalvo}"]`).checked = true;
        }
        const idiomaSalvo = localStorage.getItem('idioma') || 'pt';
        aplicarIdioma(idiomaSalvo);
        document.querySelector(`input[name="idioma"][value="${idiomaSalvo}"]`).checked = true;
    };

    // --- Eventos ---
    inputsCor.forEach(input => {
        input.addEventListener('change', () => {
            aplicarCor(input.value);
            localStorage.setItem('corTema', input.value);
        });
    });
    inputCorCustomizada.addEventListener('input', () => {
        aplicarCor(inputCorCustomizada.value);
        localStorage.setItem('corTema', inputCorCustomizada.value);
    });
    modoEscuroCheckbox.addEventListener('change', () => {
        aplicarModoEscuro(modoEscuroCheckbox.checked);
        localStorage.setItem('modoEscuro', modoEscuroCheckbox.checked);
    });
    inputsTipografia.forEach(input => {
        input.addEventListener('change', () => {
            aplicarTipografia(input.value);
            localStorage.setItem('tipografia', input.value);
        });
    });
    inputsTamanhoTexto.forEach(input => {
        input.addEventListener('change', (e) => {
            aplicarTamanhoTexto(e.target.value);
            localStorage.setItem('tamanho_texto', e.target.value);
        });
    });
    inputsIdioma.forEach(input => {
        input.addEventListener('change', (e) => {
            aplicarIdioma(e.target.value);
        });
    });

    // --- Upload da Logo ---
    logoInput.addEventListener('change', () => {
        const arquivo = logoInput.files[0];
        if (arquivo) {
            if (arquivo.size > 1024 * 1024) {
                alert("A imagem deve ter no máximo 1MB.");
                return;
            }
            if (!["image/png", "image/jpeg"].includes(arquivo.type)) {
                alert("Apenas PNG ou JPG são permitidos.");
                return;
            }
            const leitor = new FileReader();
            leitor.onload = (evento) => {
                const urlDaImagem = evento.target.result;
                logoPreviewSidebar.src = urlDaImagem;
                logoPreviewUpload.src = urlDaImagem;
            };
            leitor.readAsDataURL(arquivo);
        }
    });

    // --- Salvar Configurações em TXT (inclui Usuário) ---
    form.addEventListener('submit', function(event) {
        event.preventDefault();
        const formData = new FormData(form);
        let texto = '';

        // Captura o usuário primeiro
        const usuario = formData.get('usuario');
        texto += `Usuário: ${usuario}\n`;

        // Captura os demais campos
        for (let [chave, valor] of formData.entries()) {
            if (chave !== 'usuario') { // evita duplicar
                texto += `${chave}: ${valor}\n`;
            }
        }

        const blob = new Blob([texto], { type: 'text/plain' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'configuracoes.txt';
        link.click();
    });

    carregarConfiguracoesSalvas();
});

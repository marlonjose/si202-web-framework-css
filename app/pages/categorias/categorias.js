// =====================================================================
// EstoqueFácil — página Categorias (app/pages/categorias/index.html)
// Cards com as categorias do catálogo (JSON Server) e contagem de
// produtos por categoria
// =====================================================================
$(async function () {
  await Repositorio.verificarApiFake();
  UI.atualizarBadgeModo(Repositorio.modoLocal);
  // JSON Server desligado: avisa com mensagem clara (o app segue no Web Storage)
  if (Repositorio.modoLocal) {
    UI.toast('JSON Server desligado: os dados ficam salvos só neste navegador.', 'alerta');
  }

  const $grade = $('#div-grade-categorias').empty();

  // Produtos do catálogo (JSON Server com fallback para Web Storage)
  const produtos = await Repositorio.listarProdutos();

  // Contagem de produtos por categoria
  const contagem = {};
  produtos.forEach(function (p) {
    const slug = p.categoriaSlug || slugify(p.categoria);
    contagem[slug] = (contagem[slug] || 0) + 1;
  });

  // Categorias cadastradas (entidade /categorias da API fake)
  const categorias = {}; // slug -> { nome, icone }
  (await Repositorio.listarCategorias()).forEach(function (cat) {
    categorias[cat.slug] = {
      nome: cat.nome,
      icone: cat.icone || ICONE_PADRAO_CATEGORIA,
    };
  });

  // Categorias que só existem em produtos (ex.: importados), para a
  // página refletir exatamente o que o catálogo tem
  produtos.forEach(function (p) {
    const slug = p.categoriaSlug || slugify(p.categoria);
    if (!categorias[slug]) {
      categorias[slug] = { nome: p.categoria, icone: ICONE_PADRAO_CATEGORIA };
    }
  });

  // Montagem dos cards com criação de elementos via DOM (manipulação dinâmica)
  Object.keys(categorias)
    .sort()
    .forEach(function (slug) {
      const cat = categorias[slug];
      const total = contagem[slug] || 0;

      const $col = $('<div>', { class: 'col' });
      // Componente Card do Bootstrap (.card + .card-body), com o estilo do Design System (.card-categoria)
      const $card = $('<div>', { class: 'card card-categoria h-100' });
      const $corpo = $('<div>', { class: 'card-body p-3' });

      // Capa da categoria vinda do Cloudinary (ID 09/10)
      // srcset com 3 larguras + sizes: o navegador calcula quanto espaço o card
      // ocupa (1 coluna no celular até 4 no desktop) e baixa só a versão mais próxima
      const padrao = CATEGORIAS_PADRAO.find(function (c) {
        return c.slug === slug;
      });
      if (padrao && padrao.capa) {
        const url = (largura) =>
          UI.urlCloudinary(padrao.capa, `w_${largura},ar_16:9,c_fill,f_webp,q_auto`);
        const $capa = $('<div>', { class: 'cat-capa' }).append(
          $('<img>', {
            src: url(400),
            srcset: `${url(400)} 400w, ${url(800)} 800w, ${url(1200)} 1200w`,
            sizes:
              '(min-width: 1200px) 25vw, (min-width: 768px) 33vw, (min-width: 576px) 50vw, 100vw',
            alt: 'Foto ilustrativa da categoria ' + cat.nome,
            width: 400,
            height: 225,
            loading: 'lazy',
          })
        );
        $card.append($capa);
      }

      const $cabecalho = $('<div>', { class: 'd-flex align-items-center gap-3 mb-2' });
      const $icone = $('<div>', { class: 'cat-icon' }).append(
        $('<span>', { class: 'material-symbols-outlined', 'aria-hidden': 'true' }).text(cat.icone)
      );
      const $titulo = $('<h2>', { class: 'card-title h6 fw-bold mb-0 flex-grow-1' }).text(cat.nome);
      $cabecalho.append($icone, $titulo);

      const $info = $('<p>', { class: 'card-text small text-muted-app mb-3' }).text(
        total === 1 ? '1 produto no catálogo' : total + ' produtos no catálogo'
      );

      const $botao = $('<a>', {
        class: 'btn btn-sm btn-outline-primary stretched-link',
        href: '../../index.html?categoria=' + encodeURIComponent(slug),
      }).text('Ver produtos');

      $corpo.append($cabecalho, $info, $botao);
      $card.append($corpo);
      $col.append($card);
      $grade.append($col);
    });

  // Efeito de entrada suave nos cards (animação jQuery — ID 20)
  $grade.hide().fadeIn(250);
});

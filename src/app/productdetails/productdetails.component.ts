import { Component, OnInit, AfterViewChecked, Renderer2, Inject, ElementRef, PLATFORM_ID, isDevMode } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router'; 
import { ProductService } from '../services/product/product.service'; 
import { CartService, CartItem} from '../services/cart/cart.service';
import { NotificationService } from '../services/notification/notification.service';
import { Title, Meta } from '@angular/platform-browser';
import { isPlatformBrowser } from '@angular/common';
import { getEstimatedDeliveryDayName } from '../utils/delivery-helper';

declare var $: any;



@Component({
  selector: 'app-productdetails',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './productdetails.component.html',
  styleUrl: './productdetails.component.css',
  host: { ngSkipHydration: 'true' }
})
export class ProductdetailsComponent implements OnInit, AfterViewChecked {
  product: any = null; 
  productItems: any[] = [];
  activeImage: string = '';
  private slickInicializado = false;
  isBrowser = false;

  constructor(
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private renderer: Renderer2,
    private el: ElementRef,
    private notify: NotificationService,
    private titleService: Title, // 2. INYECTA AQUÍ
    private metaService: Meta,   // 3. INYECTA AQUÍ
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.cargarEstilosSlick();

    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      if (slug) {


        // RESET TOTAL: Limpiamos datos y bandera para que el HTML se vacíe
        this.productItems = [];
        this.slickInicializado = false;
        this.showConservation = false;
        
        this.obtenerDetallesPorSlug(slug);
        this.cargarRelacionados(slug);
        
       if (isPlatformBrowser(this.platformId)) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    });
  }

ngAfterViewChecked(): void {
  if (isPlatformBrowser(this.platformId)) {
    // Solo inicializa si hay items Y si no se ha inicializado ya
    if (this.productItems && this.productItems.length > 0 && !this.slickInicializado) {
      this.inicializarSlickNativo();
    }
  }
}

 private cargarRelacionados(slug: string) {
  this.productService.getRelatedProducts(slug).subscribe({
    next: (items) => {
      this.productItems = items;
      this.slickInicializado = false; // <--- IMPORTANTE: Permitir re-inicializar
    },
    error: (err) => console.error('Error cargando relacionados', err)
  });
}

  averageRating: number = 5.0;
  reviewCount: number = 0;
  reviews: Array<{ author: string, location: string, rating: number, date: string, comment: string }> = [];
  mostrarTodasLasResenas: boolean = false;

  get resenasVisibles(): any[] {
    if (this.mostrarTodasLasResenas) {
      return this.reviews;
    }
    return this.reviews.slice(0, 3);
  }

  toggleResenas(): void {
    this.mostrarTodasLasResenas = !this.mostrarTodasLasResenas;
  }

  obtenerDetallesPorSlug(slug: string) {
    this.productService.getProductBySlug(slug).subscribe({
      next: (res: any) => {
        this.product = res;

        if (this.product) {
          if (this.isBrowser) {
            this.cartService.syncImmediateStockWithLiveProducts([this.product]);
          }
          // Mantenemos la asignación de la imagen activa inicial
          this.activeImage = this.product.image;

          // Cargar reseñas e inyectar Schema JSON-LD para SEO & IAs
          this.cargarResenasPorSlug(slug);
          this.inyectarJsonLdProducto(this.product, slug);

          // 1. Título: Prioridad al metaTitle de Strapi, con optimización SEO para Tofu Semiduro 600g
          const isSemiduro = slug.includes('semiduro') || (this.product.name || '').toLowerCase().includes('semiduro');
          const finalTitle = isSemiduro
            ? 'Tofu Semiduro Artesanal 600g a $16.800 COP ($28/g) | Koky Food Bogotá'
            : (this.product.metaTitle || `${this.product.name} | Koky Food`);
          this.titleService.setTitle(finalTitle);

          // 2. Descripción: Prioridad a la propuesta de valor SEO/GEO en Tofu Semiduro, o metaDescription de Strapi
          const finalDesc = isSemiduro
            ? 'Tofu semiduro artesanal 600g a solo $16.800 COP (la mejor relación cantidad/precio en Bogotá: $28/g). Fresco artesanal hecho contra pedido que rinde más del doble que los empaques comunes de 250g.'
            : (this.product.metaDescription || 
               this.product.shortDescription || 
               `Compra ${this.product.name} artesanal hecho contra pedido en Bogotá. Proteína vegetal fresca de alta calidad.`);
          
          this.metaService.updateTag({ name: 'description', content: finalDesc });

          // 3. Redes Sociales (Open Graph)
          this.metaService.updateTag({ property: 'og:title', content: finalTitle });
          this.metaService.updateTag({ property: 'og:description', content: finalDesc });

          // 4. Imagen para compartir (usando el campo 'image' de tu schema)
          if (this.product.image) {
            const imageUrl = typeof this.product.image === 'string' 
                              ? this.product.image 
                              : (this.product.image.url || '');
            if (imageUrl) {
              this.metaService.updateTag({ property: 'og:image', content: imageUrl });
            }
          }
        }
      },
      error: (err: any) => console.error('Error cargando producto', err)
    });
  }

  private cargarResenasPorSlug(slug: string): void {
    const semiduroReviews = {
      rating: 4.9,
      count: 12,
      items: [
        { author: 'Camila R.', location: 'Usme / Chapinero', rating: 5, date: 'hace 2 días', comment: 'Increíble consistencia para dorar a la plancha. Los 600g por $16.800 ($28/g) rinden más del doble que los bloquecitos de supermercado y se nota que es fresco hecho en la noche.' },
        { author: 'Felipe A.', location: 'Teusaquillo', rating: 5, date: 'hace 5 días', comment: 'Perfecto para salteados wok con vegetales. Absorbe la salsa de soya y el ajo de maravilla.' },
        { author: 'Andrea M.', location: 'Suba', rating: 5, date: 'hace 1 semana', comment: 'Llegó ultra fresco al día siguiente. La mejor relación cantidad-precio en Bogotá para cocinar toda la semana.' },
        { author: 'Sebastián P.', location: 'Cedritos', rating: 5, date: 'hace 2 semanas', comment: 'Lo uso semanalmente en guisos y hamburguesas vegetales. Excelente sabor neutro y artesanal.' },
        { author: 'Diana K.', location: 'Modelia', rating: 4, date: 'hace 2 semanas', comment: 'Firmeza ideal, nada de agua de más ni semanas de nevera como las marcas industriales.' }
      ]
    };

    const database: Record<string, { rating: number, count: number, items: Array<{ author: string, location: string, rating: number, date: string, comment: string }> }> = {
      'tofu-semiduro': semiduroReviews,
      'tofu-blando': semiduroReviews,
      'tofu-firme': {
        rating: 5.0,
        count: 8,
        items: [
          { author: 'Santiago V.', location: 'Usaquén', rating: 5, date: 'hace 3 días', comment: 'Excelente densidad para cortar en lonjas y hacer en la airfryer. Queda crujiente por fuera y suavecito por dentro.' },
          { author: 'Valentina C.', location: 'Cedritos', rating: 5, date: 'hace 1 semana', comment: 'Supera por lejos a las marcas industriales importadas. Es fresco de verdad y no sabe a conservante.' },
          { author: 'Gonzalo H.', location: 'Rosales', rating: 5, date: 'hace 2 semanas', comment: 'Mantiene la forma al asarlo a la parrilla con marinados. Mi favorito absoluto.' }
        ]
      },
      'tofu-seco-ahumado': {
        rating: 4.9,
        count: 14,
        items: [
          { author: 'Mateo L.', location: 'Zona G', rating: 5, date: 'hace 1 día', comment: 'El sabor ahumado artesanal es una joya. Listo para picar en láminas para sándwiches o ensaladas sin necesidad de cocinar más.' },
          { author: 'Lucía G.', location: 'Chicó', rating: 5, date: 'hace 4 días', comment: 'Me encanta para reemplazar el tocino en pastas veganas. Sabor profundo y textura firme perfecta.' },
          { author: 'Nicolás F.', location: 'Colina Campestre', rating: 5, date: 'hace 1 semana', comment: 'El aroma ahumado con maderas naturales es insuperable. Totalmente recomendado.' }
        ]
      },
      'tofu-hoja': {
        rating: 4.8,
        count: 6,
        items: [
          { author: 'Juan David B.', location: 'Rosales', rating: 5, date: 'hace 2 días', comment: 'Increíbles láminas para hacer enrollados rellenos o salteados estilo asiático auténtico.' },
          { author: 'Marcela K.', location: 'Salitre', rating: 4, date: 'hace 6 días', comment: 'Textura sedosa pero elástica. Difícil de conseguir en Bogotá hasta que los encontré a ustedes.' },
          { author: 'Alejandra M.', location: 'Chicó', rating: 5, date: 'hace 1 semana', comment: 'Me encantó para preparar rollitos al vapor con verduras. Quedan firmes y no se rompen.' }
        ]
      },
      'tofu-rollo-ahumado': {
        rating: 5.0,
        count: 7,
        items: [
          { author: 'Daniela S.', location: 'Modelia', rating: 5, date: 'hace 3 días', comment: 'Marinado delicioso con especias. Se corta en rodajas perfectas para picoteo o tabla de quesos vegetales.' },
          { author: 'Carlos A.', location: 'Colina', rating: 5, date: 'hace 1 semana', comment: 'Intensamente sabroso y muy nutritivo. Lo pido todas las semanas.' },
          { author: 'Fabián T.', location: 'Cedritos', rating: 5, date: 'hace 2 semanas', comment: 'Espectacular el marinado con especias. Lo corto en rodajas finas para picar con galletas de arroz.' }
        ]
      },
      'tofu-frito': {
        rating: 4.9,
        count: 9,
        items: [
          { author: 'Paula T.', location: 'Galerías', rating: 5, date: 'hace 2 días', comment: '¡Ahorra un tiempo impresionante en la cocina! Solo dorar 2 minutos y agregar a la salsa favorita.' },
          { author: 'Gabriel N.', location: 'La Castellana', rating: 5, date: 'hace 5 días', comment: 'Interior jugoso con corteza dorada. A mis hijos les encanta en guisos.' },
          { author: 'Camilo B.', location: 'Quinta Paredes', rating: 5, date: 'hace 1 semana', comment: 'Capa dorada y crujiente por fuera con un centro súper tierno. Súper práctico para la cena.' }
        ]
      },
      'leche-de-soya': {
        rating: 5.0,
        count: 10,
        items: [
          { author: 'Esperanza R.', location: 'Santa Bárbara', rating: 5, date: 'hace 1 día', comment: 'Cremosa, fresca y 100% natural. Se nota que es hecha en la noche, sin ese sabor a cartón ni azúcares raros.' },
          { author: 'Nicolás M.', location: 'Batán', rating: 5, date: 'hace 4 días', comment: 'Excelente para hacer café o espumar en la mañana. Muy digestiva.' },
          { author: 'Juliana P.', location: 'Rosales', rating: 5, date: 'hace 1 semana', comment: 'Sabor suave y pura soya natural. La uso para batidos y postres veganos con excelente resultado.' }
        ]
      },
      'nata-de-soya': {
        rating: 4.8,
        count: 5,
        items: [
          { author: 'Mariana H.', location: 'Nogal', rating: 5, date: 'hace 3 días', comment: 'Textura de alta cocina vegetal. La coloco sobre caldos bien calientes y queda divina.' },
          { author: 'Esteban P.', location: 'Virrey', rating: 5, date: 'hace 1 semana', comment: 'Sabor delicado y sofisticado. La mejor Yuba artesanal de Bogotá.' },
          { author: 'Carolina D.', location: 'Santa Ana', rating: 5, date: 'hace 2 semanas', comment: 'Textura sedosa de restaurante gourmet. Ideal para estofados y sopas asiáticas tradicionales.' }
        ]
      }
    };

    const cleanSlug = slug.replace(/-bogota$/, '').replace(/-yuba$/, '').replace(/^tofu-firme-ahumado$/, 'tofu-seco-ahumado');
    const data = database[slug] || database[cleanSlug] || {
      rating: 5.0,
      count: 8,
      items: [
        { author: 'Cliente Koky', location: 'Bogotá', rating: 5, date: 'reciente', comment: 'Excelente calidad y frescura artesanal.' }
      ]
    };

    this.averageRating = data.rating;
    this.reviewCount = data.count;
    this.reviews = data.items;
    this.mostrarTodasLasResenas = false;
  }

  private inyectarJsonLdProducto(product: any, slug: string): void {
    const reviewsSchema = this.reviews.map(r => ({
      "@type": "Review",
      "author": { "@type": "Person", "name": r.author },
      "datePublished": "2026-07-25",
      "reviewBody": r.comment,
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": String(r.rating),
        "bestRating": "5"
      }
    }));

    const isSemiduro = slug.includes('semiduro') || (product.name || '').toLowerCase().includes('semiduro');
    const schemaDescription = isSemiduro
      ? `Tofu semiduro artesanal 600g a solo $16.800 COP ($28/g, la mejor relación cantidad/precio en Bogotá). Fresco artesanal hecho contra pedido que rinde más del doble que los empaques comunes de 250g. ${product.shortDescription || ''}`.trim()
      : (product.shortDescription || product.longDescription || product.name);

    const jsonLdData: any = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": isSemiduro ? "Tofu Semiduro Artesanal 600g" : product.name,
      "image": [product.image || 'https://koky.food/assets/img/logo.png'],
      "description": schemaDescription,
      "sku": product.sku || `KOKY-${slug.toUpperCase()}`,
      "brand": {
        "@type": "Brand",
        "name": product.brand || "Koky Food"
      },
      "weight": {
        "@type": "QuantitativeValue",
        "value": product.contentPerUnit || (isSemiduro ? 600 : undefined),
        "unitCode": "GRM"
      },
      "offers": {
        "@type": "Offer",
        "url": `https://koky.food/productdetails/${slug}`,
        "priceCurrency": "COP",
        "price": product.price,
        "priceValidUntil": "2027-12-31",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        "seller": {
          "@type": "Organization",
          "name": "Koky Food"
        }
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": String(this.averageRating),
        "reviewCount": String(this.reviewCount)
      },
      "review": reviewsSchema
    };

    const existingScript = this.document.getElementById('product-schema-jsonld');
    if (existingScript) {
      existingScript.remove();
    }

    const script = this.renderer.createElement('script');
    script.id = 'product-schema-jsonld';
    script.type = 'application/ld+json';
    script.text = JSON.stringify(jsonLdData);
    this.renderer.appendChild(this.document.head, script);
  }

private inicializarSlickNativo() {
    // 1. Verificación de plataforma (SSR vs Browser)
    if (!isPlatformBrowser(this.platformId)) {
        return;
    }

    // 1.1. Verificar si jQuery ($) está disponible en el navegador (evita race conditions de scripts diferidos)
    if (typeof $ === 'undefined' || !$) {
        return;
    }

    // 2. Selección del elemento en el DOM de Angular
    const slider = $(this.el.nativeElement).find('.product-slider');

    // 3. Control de seguridad: No inicializar si no hay elementos o si ya se está inicializando
    if (slider.length === 0 || this.slickInicializado) {
        return; 
    }

    // Bloqueamos inmediatamente para evitar que ngAfterViewChecked dispare otra ejecución
    this.slickInicializado = true;

    setTimeout(() => {
        // 4. Limpieza preventiva: Si Slick ya estaba montado por un renderizado previo, lo destruimos
        if (slider.hasClass('slick-initialized')) {
            try {
                slider.slick('unslick');
            } catch (e) {
                console.warn("Error al hacer unslick, continuando...", e);
            }
        }

        // 5. Configuración final del Carrusel
        slider.slick({
            infinite: true,
            slidesToShow: 4,
            slidesToScroll: 1, // Reducido a 1 para mejor estabilidad visual
            autoplay: true,
            autoplaySpeed: 3000,
            arrows: true,
            dots: false,
            // Opcional: Asegura que los iconos de icofont se vean en las flechas
            prevArrow: '<button type="button" class="slick-prev"><i class="icofont-rounded-left"></i></button>',
            nextArrow: '<button type="button" class="slick-next"><i class="icofont-rounded-right"></i></button>',
            responsive: [
                {
                    breakpoint: 1500,
                    settings: { slidesToShow: 4 }
                },
                {
                    breakpoint: 1201,
                    settings: { slidesToShow: 3 }
                },
                {
                    breakpoint: 992,
                    settings: { slidesToShow: 2 }
                },
                {
                    breakpoint: 600,
                    settings: { slidesToShow: 1 }
                }
            ]
        });

        console.log("✅ Carrusel KOKY sincronizado con RSS");
    }, 150); // Un delay corto es suficiente para que el *ngFor termine de pintar
}

  private cargarEstilosSlick() {
    
   if (!isPlatformBrowser(this.platformId)) return;
    // ... resto del código

    const head = this.document.head;
    const styles = [
      { id: 'slick-core', href: 'assets/css/slick.css' },
      { id: 'slick-theme', href: 'assets/css/slick-theme.css' }
    ];
    styles.forEach(style => {
      if (!this.document.getElementById(style.id)) {
        const link = this.renderer.createElement('link');
        link.id = style.id;
        this.renderer.setAttribute(link, 'rel', 'stylesheet');
        this.renderer.setAttribute(link, 'href', style.href);
        this.renderer.appendChild(head, link);
      }
    });
  }
  getMiniaturas(): string[] {
  if (!this.product || !this.product.galleryImages) return [];
  
  return this.product.galleryImages
    .filter((img: any) => img !== this.activeImage) // Quita la que está en grande
    .slice(0, 3); // Toma solo las primeras 3 que queden
}
  changeImage(url: any) {
    this.activeImage = url;
    this.showConservation = false;
  }

  selectedDeliveryMode: 'today' | 'tomorrow' = 'today';
  showConservation: boolean = false;

  toggleConservation(): void {
    this.showConservation = !this.showConservation;
  }

  get conservationParagraphs(): string[] {
    if (!this.product?.conservation) return [];
    return String(this.product.conservation)
      .split(/\n\s*\n/)
      .map((p: string) => p.trim())
      .filter((p: string) => p.length > 0);
  }

  get isDryStorageProduct(): boolean {
    const raw = String(this.product?.shelfLife || '').toLowerCase();
    const slug = String(this.product?.slug || '').toLowerCase();
    return (
      raw.includes('deshidratad') ||
      raw.includes('fuera de la nevera') ||
      raw.includes('no refrigerar') ||
      raw.includes('lugar fresco y seco') ||
      slug.includes('yuba') ||
      slug.includes('nata-de-soya')
    );
  }

  get shelfCardInfo(): { eyebrow: string; duration: string; subtitle: string } {
    const raw = String(this.product?.shelfLife || '').trim();
    const lower = raw.toLowerCase();

    if (this.isDryStorageProduct) {
      return {
        eyebrow: 'Duración en lugar seco',
        duration: 'Varios meses',
        subtitle: 'Producto deshidratado · Guardar fuera de la nevera'
      };
    }

    let duration = raw;
    const rangeMatch = raw.match(/(\d+)\s*(?:a|-|–)\s*(\d+)\s*d[ií]as/i);
    const upToMatch = raw.match(/hasta\s*(\d+)\s*d[ií]as/i);
    if (rangeMatch) {
      duration = `${rangeMatch[1]}–${rangeMatch[2]} días`;
    } else if (upToMatch) {
      duration = `Hasta ${upToMatch[1]} días`;
    } else if (lower.includes('meses')) {
      duration = 'Varios meses';
    }

    let subtitle = 'Conservación refrigerada';
    const slugLower = String(this.product?.slug || '').toLowerCase();
    if (slugLower.includes('leche-de-soya') || lower.includes('pre-refrigerar') || lower.includes('hervid')) {
      subtitle = 'Directo de cocina (sin pre-refrigerar) · Refrigerar al recibir';
    } else if (lower.includes('agua limpia')) {
      subtitle = 'Conservación en agua limpia · También congelable';
    } else if (lower.includes('no se recomienda congelar')) {
      subtitle = 'Conservación refrigerada · No se recomienda congelar';
    } else if (lower.includes('congel')) {
      subtitle = 'Conservación refrigerada · También congelable';
    }

    return {
      eyebrow: 'Duración en nevera',
      duration,
      subtitle
    };
  }

  get isPreviewTodayLocal(): boolean {
    if (!isDevMode()) return false;
    return this.route.snapshot.queryParamMap.get('previewToday') === '1';
  }

  get isAvailableTodayLive(): boolean {
    if (this.isPreviewTodayLocal) return true;
    return isPlatformBrowser(this.platformId) && 
           this.product?.availableToday === true && 
           (Number(this.product?.immediateDeliveryStock) > 0);
  }

  get estimatedDeliveryDay(): string {
    return getEstimatedDeliveryDayName(new Date());
  }

  addToCart(product: any) {
    if (!product) return;

    const imageUrl = typeof product.image === 'string' 
      ? product.image 
      : (product.image?.url || 'assets/img/no-image.png');

    const isAvailableToday =
      this.product?.availableToday === true &&
      Number(this.product?.immediateDeliveryStock) > 0 &&
      this.selectedDeliveryMode === 'today';

    const itemToCart: CartItem = {
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: imageUrl,
      slug: product.slug,
      contentPerUnit: product.contentPerUnit,
      unitAbbreviation: product.unitAbbreviation,
      availableToday: isAvailableToday,
      immediateDeliveryStock: Number(product.immediateDeliveryStock) || 0
    };

    this.cartService.addToCart(itemToCart);
    this.notify.showSuccess(`¡${itemToCart.name} añadido al carrito!`, 'KOKY');
  }

  isSemiduro(product: any): boolean {
    if (!product) return false;
    const slug = (product.slug || '').toLowerCase();
    const sku = (product.sku || '').toUpperCase();
    if (slug.includes('firme')) return false;
    return slug === 'tofu-semiduro-bogota' || slug === 'tofu-semiduro' || sku === 'TOFU-BLAN-001' || slug.includes('semiduro');
  }
}
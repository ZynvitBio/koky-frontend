import { Component, OnInit, ChangeDetectorRef, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { CartService, CartItem } from '../services/cart/cart.service';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { filter } from 'rxjs/operators';
import { getDynamicAnnouncementText, getEstimatedDeliveryDayName } from '../utils/delivery-helper';

@Component({
  selector: 'app-header',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit {
  totalItems = 0;
  menuOpen   = false;  // 👈 controla el menú
  showAnnouncement = false; // 👈 Comienza en false para que el servidor (SSR) no lo renderice y evitar parpadeos de carga
  showVacationBar = false;  // 👈 Barra superior de vacaciones (activa en diciembre hasta el 6 de enero, hora Bogotá)
  vacationModalOpen = false; // 👈 Modal con el póster completo de vacaciones
  cartOpen = false; // 👈 controla el panel lateral del carrito
  cartItems: CartItem[] = [];
  isBrowser = false; // 👈 Evita desalineaciones de renderizado SSR e hidratación

  getAnnouncementText(): string {
    return getDynamicAnnouncementText();
  }

  get estimatedDeliveryDay(): string {
    return getEstimatedDeliveryDayName(new Date());
  }

  constructor(
    private router: Router, 
    private cartService: CartService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (typeof window !== 'undefined') {
      this.isBrowser = true;
    }

    this.showVacationBar = this.isWithinVacationNoticeWindow();

    this.cartService.cart$.subscribe(items => {
      this.totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
      this.cartItems = items;
      this.cdr.detectChanges();
    });

    this.cartService.cartOpen$.subscribe(open => {
      this.cartOpen = open;
      this.cdr.detectChanges();
    });

    // 👈 cierra el menú y el carrito en cada navegación
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        this.menuOpen = false;
        this.cartService.closeCart();
      });

    // 👈 Activar en el cliente tras la carga si NO ha sido cerrado en esta sesión
    if (typeof window !== 'undefined') {
      const dismissed = sessionStorage.getItem('koky_announcement_dismissed');
      if (dismissed !== 'true') {
        this.showAnnouncement = true;
        this.cdr.detectChanges(); // Fuerza a Angular a renderizar y animar la cápsula flotante
      }
    }
  }

  closeAnnouncement(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.showAnnouncement = false;
    this.cdr.detectChanges(); // Fuerza el refresco visual instantáneo
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('koky_announcement_dismissed', 'true'); // Persiste solo durante la sesión actual de navegación
    }
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  private isWithinVacationNoticeWindow(): boolean {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Bogota',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(new Date());
      const month = Number(parts.find(p => p.type === 'month')?.value || 0);
      const day = Number(parts.find(p => p.type === 'day')?.value || 0);
      return month === 12 || (month === 1 && day <= 6);
    } catch {
      const now = new Date();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      return month === 12 || (month === 1 && day <= 6);
    }
  }

  openVacationModal(event?: Event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.vacationModalOpen = true;
    this.cdr.detectChanges();
  }

  closeVacationModal(event?: Event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.vacationModalOpen = false;
    this.cdr.detectChanges();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey() {
    if (this.vacationModalOpen) {
      this.closeVacationModal();
    }
  }

  closeMenu() {
    this.menuOpen = false;
  }

  goToBlog() {
    this.router.navigate(['/blog']);
    this.closeMenu();
  }

  // --- MÉTODOS DEL CARRITO DESLIZANTE ---
  openCartDrawer(event?: Event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.cartService.openCart();
  }

  closeCartDrawer(event?: Event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.cartService.closeCart();
  }

  removeFromCart(item: CartItem) {
    this.cartService.removeFromCart(item.id, item.availableToday);
  }

  incrementQuantity(item: CartItem) {
    this.cartService.addToCart({ ...item, quantity: 1 });
  }

  decrementQuantity(item: CartItem) {
    this.cartService.decreaseQuantity(item.id, item.availableToday);
  }

  getTotalPrice(): number {
    return this.cartService.getTotal();
  }

  get isMixedCart(): boolean {
    const hasToday = this.cartItems.some(item => item.availableToday === true);
    const hasTomorrow = this.cartItems.some(item => !item.availableToday);
    return hasToday && hasTomorrow;
  }

  goToCheckout() {
    this.cartService.closeCart();
    this.router.navigate(['/checkout']);
  }
}

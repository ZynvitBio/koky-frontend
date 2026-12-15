import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-vacation-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section *ngIf="isVisible" class="vacation-beach-section" aria-label="Aviso de vacaciones Koky Food">
      <div class="container">
        <div class="vacation-beach-card">
          <div class="vacation-beach-scrim" aria-hidden="true"></div>

          <div class="vacation-beach-content">
            <div class="vacation-headline">
              <span class="vacation-script">Felices</span>
              <span class="vacation-bold">FIESTAS</span>
            </div>

            <p class="vacation-copy">
              De parte de toda la familia <strong>Koky Food</strong>, te deseamos unas fiestas llenas de salud y alegría. ¡Gracias por elegir lo fresco y artesanal!
            </p>

            <div class="vacation-schedule-box">
              <span class="vacation-schedule-label">Estaremos de vacaciones:</span>
              <span class="vacation-schedule-dates">31 de diciembre al 6 de enero</span>
              <span class="vacation-schedule-return">Retomamos entregas el 7 de enero</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .vacation-beach-section {
      padding: 24px 0 8px;
      background: #ffffff;
    }

    .vacation-beach-card {
      position: relative;
      width: 100%;
      min-height: 318px;
      border-radius: 20px;
      overflow: hidden;
      background-image: url('/assets/img/banner-vacaciones-playa.webp');
      background-size: cover;
      background-position: right 64%;
      background-repeat: no-repeat;
      border: 2.5px solid #5cb917;
      box-shadow: 0 14px 36px rgba(3, 38, 44, 0.14);
      display: flex;
      align-items: center;
    }

    /* Sutil velo luminoso solo detrás del texto (izquierda) dejando ver el cielo, mar y arena, y el gorro 100% libre a la derecha */
    .vacation-beach-scrim {
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      background: linear-gradient(
        95deg,
        rgba(255, 255, 255, 0.62) 0%,
        rgba(255, 255, 255, 0.42) 44%,
        rgba(255, 255, 255, 0.06) 66%,
        rgba(255, 255, 255, 0) 78%
      );
    }

    .vacation-beach-content {
      position: relative;
      z-index: 2;
      width: 64%;
      max-width: 670px;
      padding: 28px 34px 28px 44px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
      text-align: left;
    }

    .vacation-headline {
      display: inline-flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 12px;
      line-height: 1;
    }

    .vacation-script {
      font-family: 'Brush Script MT', 'Segoe Script', 'Pacifico', Georgia, cursive;
      font-size: 58px;
      font-weight: 700;
      color: #5cb917;
      display: inline-block;
      transform: rotate(-4deg);
      text-shadow:
        0 2px 14px rgba(255, 255, 255, 0.96),
        0 1px 3px rgba(255, 255, 255, 0.95);
    }

    .vacation-bold {
      font-family: 'Barlow Condensed', 'Montserrat', 'Segoe UI', sans-serif;
      font-size: 62px;
      font-weight: 800;
      letter-spacing: 2px;
      color: #03262c;
      text-transform: uppercase;
      display: inline-block;
      transform: rotate(-2deg);
      text-shadow:
        0 2px 14px rgba(255, 255, 255, 0.94),
        0 1px 2px rgba(255, 255, 255, 0.92);
    }

    .vacation-copy {
      margin: 0;
      max-width: 560px;
      font-family: 'Roboto', 'Segoe UI', sans-serif;
      font-size: 16px;
      font-weight: 600;
      line-height: 1.48;
      color: #03262c;
      text-shadow:
        0 0 12px rgba(255, 255, 255, 0.95),
        0 1px 2px rgba(255, 255, 255, 0.96);
    }

    .vacation-copy strong {
      font-weight: 800;
      color: #03262c;
    }

    .vacation-schedule-box {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      margin-top: 4px;
      padding: 13px 22px;
      border-radius: 14px;
      background: rgba(3, 38, 44, 0.92);
      border: 2.5px solid #5cb917;
      box-shadow: 0 8px 22px rgba(3, 38, 44, 0.24);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
    }

    .vacation-schedule-label {
      font-family: 'Roboto', 'Segoe UI', sans-serif;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.4px;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.9);
    }

    .vacation-schedule-dates {
      font-family: 'Barlow Condensed', 'Roboto', sans-serif;
      font-size: 29px;
      font-weight: 800;
      letter-spacing: 0.5px;
      line-height: 1.1;
      color: #7ee331;
    }

    .vacation-schedule-return {
      font-family: 'Roboto', 'Segoe UI', sans-serif;
      font-size: 13.5px;
      font-weight: 600;
      color: #ffffff;
      margin-top: 1px;
    }

    /* Laptop mediana / Tablet horizontal (992px - 1199px) */
    @media (max-width: 1199.98px) {
      .vacation-beach-card {
        min-height: 290px;
        background-position: 78% 64%;
      }

      .vacation-beach-content {
        width: 66%;
        padding: 24px 28px 24px 34px;
      }

      .vacation-script {
        font-size: 50px;
      }

      .vacation-bold {
        font-size: 54px;
      }
    }

    /* Tablet vertical (768px - 991px) */
    @media (max-width: 991.98px) {
      .vacation-beach-card {
        min-height: 275px;
        background-position: 82% 66%;
      }

      .vacation-beach-scrim {
        background: linear-gradient(
          95deg,
          rgba(255, 255, 255, 0.72) 0%,
          rgba(255, 255, 255, 0.52) 55%,
          rgba(255, 255, 255, 0.08) 78%,
          rgba(255, 255, 255, 0) 90%
        );
      }

      .vacation-beach-content {
        width: 72%;
        padding: 22px 20px 22px 26px;
        gap: 10px;
      }

      .vacation-script {
        font-size: 44px;
      }

      .vacation-bold {
        font-size: 46px;
      }

      .vacation-copy {
        font-size: 14.5px;
      }

      .vacation-schedule-dates {
        font-size: 25px;
      }
    }

    /* Celulares (hasta 767px): texto arriba sobre cielo/mar y gorro de Santa visible abajo a la derecha */
    @media (max-width: 767.98px) {
      .vacation-beach-section {
        padding: 16px 0 4px;
      }

      .vacation-beach-card {
        min-height: 365px;
        align-items: flex-start;
        background-position: 86% bottom;
        border-radius: 16px;
      }

      .vacation-beach-scrim {
        background: linear-gradient(
          180deg,
          rgba(255, 255, 255, 0.74) 0%,
          rgba(255, 255, 255, 0.48) 54%,
          rgba(255, 255, 255, 0.04) 76%,
          rgba(255, 255, 255, 0) 100%
        );
      }

      .vacation-beach-content {
        width: 100%;
        max-width: 100%;
        padding: 20px 18px 140px;
        gap: 9px;
      }

      .vacation-script {
        font-size: 38px;
      }

      .vacation-bold {
        font-size: 40px;
      }

      .vacation-copy {
        font-size: 13.8px;
        line-height: 1.42;
      }

      .vacation-schedule-box {
        padding: 10px 14px;
        border-radius: 12px;
      }

      .vacation-schedule-label {
        font-size: 11.5px;
      }

      .vacation-schedule-dates {
        font-size: 22px;
      }

      .vacation-schedule-return {
        font-size: 12.2px;
      }
    }

    @media (max-width: 375px) {
      .vacation-beach-content {
        padding: 18px 14px 132px;
      }

      .vacation-script {
        font-size: 33px;
      }

      .vacation-bold {
        font-size: 35px;
      }

      .vacation-schedule-dates {
        font-size: 19.5px;
      }
    }
  `]
})
export class VacationBannerComponent implements OnInit {
  isVisible = false;

  ngOnInit(): void {
    this.isVisible = this.isWithinVacationWindow();
  }

  private isWithinVacationWindow(): boolean {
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
}

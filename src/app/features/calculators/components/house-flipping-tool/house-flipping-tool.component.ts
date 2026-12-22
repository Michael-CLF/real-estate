import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal
} from '@angular/core';

import {
  CurrencyPipe,
  PercentPipe
} from '@angular/common';

const DEFAULTS = {
  purchase: 250000,
  acquisition: 3000,
  rehab: 50000,
  finance: 10000,
  tax: 2000,
  insurance: 1000,
  utilities: 2000,
  holding: 1000,
  sale: 400000,
  listing: 3,
  buyer: 2.5,
  fsboBuyer: 0,
  closing: 5000,
  extra: 0
};

type Field = keyof typeof DEFAULTS;

@Component({
  selector: 'app-house-flipping-tool',
  standalone: true,
  imports: [
    CurrencyPipe,
    PercentPipe
  ],
  templateUrl: './house-flipping-tool.component.html',
  styleUrl: './house-flipping-tool.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HouseFlippingToolComponent {

  readonly fields = [
    {
      key: 'purchase',
      label: 'Purchase price',
      percent: false
    },
    {
      key: 'acquisition',
      label: 'Acquisition closing costs',
      percent: false
    },
    {
      key: 'rehab',
      label: 'Renovation costs',
      percent: false
    },
    {
      key: 'finance',
      label: 'Financing costs (interest and fees)',
      percent: false
    },
    {
      key: 'tax',
      label: 'Property taxes',
      percent: false
    },
    {
      key: 'insurance',
      label: 'Insurance',
      percent: false
    },
    {
      key: 'utilities',
      label: 'Utilities and maintenance',
      percent: false
    },
    {
      key: 'holding',
      label: 'Other holding costs',
      percent: false
    },
    {
      key: 'sale',
      label: 'Expected resale price',
      percent: false
    },
    {
      key: 'listing',
      label: 'Listing agent commission (%)',
      percent: true
    },
    {
      key: 'buyer',
      label: 'Traditional buyer agent compensation (%)',
      percent: true
    },
    {
      key: 'fsboBuyer',
      label: 'FSBO buyer agent compensation (%)',
      percent: true
    },
    {
      key: 'closing',
      label: 'Other seller closing costs',
      percent: false
    },
    {
      key: 'extra',
      label: 'Additional FSBO expenses',
      percent: false
    }
  ] as const;

  readonly values = signal({ ...DEFAULTS });

  readonly fee = 49;

  setValue(
    key: Field,
    raw: string,
    percent: boolean
  ): void {

    const n = Number(raw);

    this.values.update(v => ({
      ...v,
      [key]: Math.min(
        percent ? 100 : 100000000,
        Math.max(0, Number.isFinite(n) ? n : 0)
      )
    }));

  }

  reset(): void {
    this.values.set({ ...DEFAULTS });
  }

  readonly result = computed(() => {

    const v = this.values();

    // Total investment expenses

    const investment =
      v.purchase +
      v.acquisition +
      v.rehab +
      v.finance +
      v.tax +
      v.insurance +
      v.utilities +
      v.holding;

    // Commission rates

    const traditionalRate =
      (v.listing + v.buyer) / 100;

    const fsboRate =
      v.fsboBuyer / 100;

    // Total selling expenses

    const traditionalCost =
      v.sale * traditionalRate +
      v.closing;

    const fsboCost =
      v.sale * fsboRate +
      v.closing +
      this.fee +
      v.extra;

    // Projected profits

    const traditionalProfit =
      v.sale -
      investment -
      traditionalCost;

    const fsboProfit =
      v.sale -
      investment -
      fsboCost;

    return {

      investment,

      traditionalCost,

      fsboCost,

      traditionalProfit,

      fsboProfit,

      savings:
        traditionalCost - fsboCost,

      traditionalROI:
        investment > 0
          ? traditionalProfit / investment
          : null,

      fsboROI:
        investment > 0
          ? fsboProfit / investment
          : null,

      traditionalBreakEven:
        traditionalRate < 1
          ? (investment + v.closing) /
            (1 - traditionalRate)
          : null,

      fsboBreakEven:
        fsboRate < 1
          ? (
              investment +
              v.closing +
              this.fee +
              v.extra
            ) / (1 - fsboRate)
          : null,

      scale: Math.max(
        1,
        Math.abs(traditionalProfit),
        Math.abs(fsboProfit)
      )

    };

  });

}
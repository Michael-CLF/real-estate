import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { PageSeoService } from '../../../../core/seo/page-seo.service';

import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  httpsCallable
} from 'firebase/functions';

import {
  functions
} from '../../../../core/infrastructure/firebase/firebase';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import {
  toObservable,
  toSignal
} from '@angular/core/rxjs-interop';

import {
  filter,
  firstValueFrom,
  take
} from 'rxjs';

import {
  AuthState
} from '../../../../core/authentication/state/auth.state';

import {
  PROFESSIONAL_CATEGORY_LABELS,
  PROFESSIONAL_TYPE_LABELS,
  ProfessionalCategory,
  ProfessionalType
} from '../../../../core/domains/users/models/professional-type';

import {
  ProfessionalServiceAreaType,
  ProfessionalStateCoverage,
  ProfessionalSubscriptionStatus,
  ProfessionalUser
} from '../../../../core/domains/users/models/professional-user.model';

import {
  OtpService
} from '../../../../core/authentication/services/otp.service';

import {
  AuthService
} from '../../../../core/authentication/services/auth.service';

import {
  AccountState
} from '../../../../core/authentication/state/account.state';

import {
  FirebaseUserRepository
} from '../../../../core/infrastructure/firebase/firebase-user.repository';

import {
  FirebaseProfessionalRepository
} from '../../../../core/infrastructure/firebase/firebase-professional.repository';

import {
  STATES
} from '../../../../core/configuration/states.config';

interface PendingProfessionalRegistration {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;

  businessName: string;

  category: ProfessionalCategory;
  professionalType: ProfessionalType;

  specialties: string[];

  stateName: string;
  stateAbbreviation: string;
  stateSlug: string;

  serviceAreaType:
  ProfessionalServiceAreaType;

  serviceAreas: string[];

  subscriptionStatus:
  ProfessionalSubscriptionStatus;
  serviceStates: ProfessionalStateCoverage[];
  website: string;
  description: string;
  logoUrl: string;

  submissionCertified: true;
}

interface ProfessionalCategoryOption {
  value: ProfessionalCategory;
  label: string;
}

interface ProfessionalTypeOption {
  value: ProfessionalType;
  label: string;
}

interface ProfessionalProfileCheckoutResult {
  checkoutSessionId: string;
  checkoutUrl: string;
}

interface CreateProfessionalRegistrationRequest {
  businessName: string;

  category: ProfessionalCategory;
  professionalType: ProfessionalType;

  specialties: string[];

  stateName: string;
  stateAbbreviation: string;
  stateSlug: string;

  serviceAreaType:
  ProfessionalServiceAreaType;

  counties: string[];
  cities: string[];

  phone: string;
  email: string;

  submissionCertified: boolean;
  plan?: ProfessionalSubscriptionStatus;
  serviceStates?: ProfessionalStateCoverage[];
  website?: string;
  description?: string;
  logoUrl?: string;
}

interface CreateProfessionalRegistrationResult {
  professionalUid: string;
  alreadyExists: boolean;
}

const CATEGORY_TYPES:
  Readonly<
    Record<
      ProfessionalCategory,
      ReadonlyArray<ProfessionalType>
    >
  > = {
  financing: [
    'bank',
    'credit_union',
    'mortgage_lender',
    'mortgage_broker',
    'construction_lender'
  ],

  legal: [
    'real_estate_attorney',
    'closing_attorney'
  ],

  title_and_closing: [
    'title_company',
    'escrow_company',
    'settlement_company',
    'mobile_notary',
    'qualified_intermediary'
  ],

  inspections: [
    'home_inspector',
    'pest_inspector',
    'environmental_inspector',
    'structural_engineer'
  ],

  property_and_valuation: [
    'independent_appraiser',
    'land_surveyor',
    'property_tax_consultant'
  ],

  home_preparation: [
    'real_estate_photographer',
    'floor_plan_service',
    'home_stager',
    'general_contractor',
    'painter',
    'handyman',
    'cleaning_company',
    'landscaper',
    'junk_removal_company',
    'locksmith'
  ],

  insurance_and_protection: [
    'insurance_agency',
    'flood_insurance_specialist',
    'home_warranty_company'
  ],

  moving_and_storage: [
    'moving_company',
    'packing_service',
    'storage_facility'
  ]
};

const CATEGORY_SPECIALTIES:
  Readonly<
    Record<
      ProfessionalCategory,
      ReadonlyArray<string>
    >
  > = {
  financing: [
    'Conventional mortgages',
    'First-time homebuyers',
    'Government lending',
    'Jumbo financing',
    'Construction loans',
    'Renovation financing',
    'Investment properties',
    'Self-employed borrowers'
  ],

  legal: [
    'Residential closings',
    'Contract review',
    'Seller representation',
    'Buyer representation',
    'Title matters',
    'Estate property sales',
    'Boundary disputes',
    'Foreclosure matters'
  ],

  title_and_closing: [
    'Title searches',
    'Title insurance',
    'Closing coordination',
    'Escrow services',
    'Remote closing support',
    'Document preparation',
    'Mobile notarization',
    '1031 exchanges'
  ],

  inspections: [
    'Pre-purchase inspections',
    'Pre-listing inspections',
    'New-construction inspections',
    'Termite inspections',
    'Radon testing',
    'Mold inspections',
    'Septic inspections',
    'Well and water testing',
    'Pool inspections',
    'Roof inspections',
    'Chimney inspections',
    'Structural evaluations',
    'Environmental testing'
  ],

  property_and_valuation: [
    'Pre-listing valuations',
    'Private-use appraisals',
    'Estate valuations',
    'Tax-appeal valuations',
    'Boundary surveys',
    'Closing surveys',
    'Elevation certificates',
    'Property tax consulting'
  ],

  home_preparation: [
    'Listing photography',
    'Floor plans',
    'Property measurements',
    'Home staging',
    'Pre-listing consultations',
    'Painting',
    'General repairs',
    'Cleaning',
    'Landscaping',
    'Junk removal',
    'Lock changes'
  ],

  insurance_and_protection: [
    'Homeowners insurance',
    'Flood insurance',
    'Landlord policies',
    'Vacant-home coverage',
    'Investment property coverage',
    'Home warranties'
  ],

  moving_and_storage: [
    'Local residential moves',
    'Long-distance moves',
    'Packing services',
    'Unpacking services',
    'Climate-controlled storage',
    'Short-term storage',
    'Moving supplies'
  ]
};

@Component({
  selector: 'app-professional-registration',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl:
    './professional-registration.component.html',
  styleUrl:
    './professional-registration.component.scss',
  changeDetection:
    ChangeDetectionStrategy.OnPush
})
export class ProfessionalRegistrationComponent
  implements OnInit, OnDestroy {

  protected readonly states = STATES;

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly formBuilder =
    inject(FormBuilder);

  private readonly otpService =
    inject(OtpService);

  private readonly authService =
    inject(AuthService);

  private readonly authState =
    inject(AuthState);

  private readonly authenticationReady$ =
    toObservable(
      this.authState.loading
    ).pipe(
      filter(
        isLoading =>
          !isLoading
      ),
      take(1)
    );

  private readonly accountState =
    inject(AccountState);

  private readonly userRepository =
    inject(FirebaseUserRepository);

  private readonly professionalRepository =
    inject(FirebaseProfessionalRepository);

  protected readonly selectedCategory =
    signal<ProfessionalCategory | null>(
      null
    );
  private selectedLogoFile: File | null = null;
  protected readonly logoUploading = signal(false);
  protected readonly uploadedLogoUrl = signal('');

  protected onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedLogoFile = null;
    this.uploadedLogoUrl.set('');
    this.registrationForm.controls.logoUrl.setValue('');
    this.errorMessage.set('');
    if (file && (file.size > 2 * 1024 * 1024 ||
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type))) {
      this.errorMessage.set('Logo must be PNG, JPEG, or WebP and no larger than 2 MB.');
      input.value = '';
      return;
    }
    this.selectedLogoFile = file;
  }

  protected hasSelectedLogo(): boolean {
    return this.selectedLogoFile !== null;
  }

  protected async uploadLogo(): Promise<void> {
    if (!this.selectedLogoFile || this.logoUploading()) return;
    this.logoUploading.set(true);
    this.errorMessage.set('');
    try {
      const logoUrl = await this.uploadSelectedLogo();
      this.uploadedLogoUrl.set(logoUrl);
      this.registrationForm.controls.logoUrl.setValue(logoUrl);
      this.successMessage.set('Business logo uploaded successfully.');
    } catch (error) {
      this.errorMessage.set(this.getErrorMessage(error, 'Logo upload failed. Please try again.'));
    } finally {
      this.logoUploading.set(false);
    }
  }

  private async uploadSelectedLogo(): Promise<string> {
    const file = this.selectedLogoFile;
    if (!file) throw new Error('Select a logo image before uploading.');
    const content = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
      reader.onerror = () => reject(new Error('Could not read logo.'));
      reader.readAsDataURL(file);
    });
    const upload = httpsCallable<{ content: string; contentType: string }, { logoUrl: string }>(
      functions, 'uploadProfessionalDraftLogo');
    const result = await upload({ content, contentType: file.type });
    return result.data.logoUrl;
  }

  protected isUpgradeMode(): boolean {
    return this.route.snapshot.queryParamMap.get('upgrade') === '1';
  }

  protected canContinueRegistration(): boolean {
    if (this.isPreparingRegistration() || this.registrationForm.pending || this.isOtpLoading() ||
      this.isCheckingExistingProfessional() || this.logoUploading()) return false;
    if (!this.registrationForm.controls.submissionCertified.value) return false;
    if (this.registrationForm.controls.subscriptionStatus.value === 'profile' &&
      !this.uploadedLogoUrl()) return false;
    if (!this.isUpgradeMode()) return this.registrationForm.valid;
    // Contact names are collected during initial registration, not during upgrades.
    return Object.entries(this.registrationForm.controls).every(([name, control]) =>
      name === 'firstName' || name === 'lastName' || control.valid);
  }

  protected readonly isPreparingRegistration = signal(false);
  protected readonly isCompletingVerification = signal(false);

  protected readonly otpStep =
    signal(false);

  protected readonly verificationComplete =
    signal(false);

  protected readonly isCheckingExistingProfessional =
    signal(true);

  protected readonly errorMessage =
    signal('');

  protected readonly successMessage =
    signal('');

  protected readonly pendingRegistration =
    signal<
      PendingProfessionalRegistration | null
    >(null);

  protected readonly categoryOptions:
    ReadonlyArray<ProfessionalCategoryOption> =
    Object.entries(
      PROFESSIONAL_CATEGORY_LABELS
    ).map(
      ([value, label]) => ({
        value:
          value as ProfessionalCategory,
        label
      })
    );

  protected readonly professionalTypeOptions =
    computed<
      ReadonlyArray<ProfessionalTypeOption>
    >(() => {
      const category =
        this.selectedCategory();

      if (!category) {
        return [];
      }

      return CATEGORY_TYPES[category].map(
        value => ({
          value,
          label:
            PROFESSIONAL_TYPE_LABELS[value]
        })
      );
    });

  protected readonly specialtyOptions =
    computed<ReadonlyArray<string>>(
      () => {
        const category =
          this.selectedCategory();

        return category
          ? CATEGORY_SPECIALTIES[category]
          : [];
      }
    );

  protected readonly registrationForm =
    this.formBuilder.nonNullable.group({
      stateSlug: [
        '',
        [
          Validators.required,
          Validators.pattern(
            `^(?:${STATES.map(state => state.slug).join('|')})$`
          )
        ]
      ],
      firstName: [
        '',
        [
          Validators.required,
          Validators.maxLength(60)
        ]
      ],

      lastName: [
        '',
        [
          Validators.required,
          Validators.maxLength(60)
        ]
      ],

      email: [
        '',
        [
          Validators.required,
          Validators.email,
          Validators.maxLength(254)
        ]
      ],

      businessName: [
        '',
        [
          Validators.required,
          Validators.maxLength(120)
        ]
      ],

      category:
        this.formBuilder.nonNullable.control<
          ProfessionalCategory | ''
        >(
          '',
          {
            validators: [
              Validators.required
            ]
          }
        ),

      professionalType:
        this.formBuilder.nonNullable.control<
          ProfessionalType | ''
        >(
          '',
          {
            validators: [
              Validators.required
            ]
          }
        ),

      specialties:
        this.formBuilder.nonNullable.control<
          string[]
        >(
          [],
          {
            validators: [
              Validators.required
            ]
          }
        ),

      phone: [
        '',
        [
          Validators.required,
          Validators.pattern(
            /^\(\d{3}\) \d{3}-\d{4}$/
          )
        ]
      ],

      serviceAreaType:
        this.formBuilder.nonNullable.control<
          ProfessionalServiceAreaType
        >(
          'statewide',
          {
            validators: [
              Validators.required
            ]
          }
        ),

      serviceAreas: [
        '',
        [
          Validators.maxLength(500)
        ]
      ],

      website: [''],
      description: [''],
      logoUrl: [''],
      extraState1: [''],
      extraType1: this.formBuilder.nonNullable.control<ProfessionalServiceAreaType>('statewide'),
      extraAreas1: [''],
      extraState2: [''],
      extraType2: this.formBuilder.nonNullable.control<ProfessionalServiceAreaType>('statewide'),
      extraAreas2: [''],
      extraState3: [''],
      extraType3: this.formBuilder.nonNullable.control<ProfessionalServiceAreaType>('statewide'),
      extraAreas3: [''],
      extraState4: [''],
      extraType4: this.formBuilder.nonNullable.control<ProfessionalServiceAreaType>('statewide'),
      extraAreas4: [''],
      subscriptionStatus:
        this.formBuilder.nonNullable.control<
          ProfessionalSubscriptionStatus
        >(
          'free',
          {
            validators: [
              Validators.required
            ]
          }
        ),

      submissionCertified: [
        false,
        [
          Validators.requiredTrue
        ]
      ]
    });

  protected readonly stateSlug = toSignal(
    this.registrationForm.controls.stateSlug.valueChanges,
    {
      initialValue:
        this.registrationForm.controls.stateSlug.value
    }
  );

  protected readonly selectedState = computed(() =>
    STATES.find(state =>
      state.slug === this.stateSlug()
    )
  );

  protected readonly stateName = computed(() =>
    this.selectedState()?.name ??
    'your selected state'
  );

  protected onStateChange(): void {
    this.registrationForm.controls.serviceAreas.reset('');
  }

  private buildServiceStates(): ProfessionalStateCoverage[] {
    const values = this.registrationForm.getRawValue();
    const primary = this.selectedState();
    if (!primary) throw new Error('Select a service state.');
    const parseAreas = (value: string) => value.split(',').map(v => v.trim()).filter(Boolean);
    const coverage: ProfessionalStateCoverage[] = [{
      stateName: primary.name, stateAbbreviation: primary.abbreviation,
      stateSlug: primary.slug, serviceAreaType: values.serviceAreaType,
      counties: values.serviceAreaType === 'counties' ? parseAreas(values.serviceAreas) : [],
      cities: values.serviceAreaType === 'cities' ? parseAreas(values.serviceAreas) : []
    }];
    if (values.subscriptionStatus === 'profile') {
      const extras = [
        [values.extraState1, values.extraType1, values.extraAreas1],
        [values.extraState2, values.extraType2, values.extraAreas2],
        [values.extraState3, values.extraType3, values.extraAreas3],
        [values.extraState4, values.extraType4, values.extraAreas4]
      ] as Array<[string, ProfessionalServiceAreaType, string]>;
      for (const [slug, type, areas] of extras) {
        if (!slug) continue;
        const state = STATES.find(item => item.slug === slug);
        if (!state) throw new Error('Select a valid additional state.');
        coverage.push({
          stateName: state.name, stateAbbreviation: state.abbreviation,
          stateSlug: slug, serviceAreaType: type,
          counties: type === 'counties' ? parseAreas(areas) : [],
          cities: type === 'cities' ? parseAreas(areas) : []
        });
      }
    }
    if (new Set(coverage.map(c => c.stateSlug)).size !== coverage.length) {
      throw new Error('Each service state must be unique.');
    }
    if (coverage.some(c => c.serviceAreaType === 'counties' && !c.counties.length ||
      c.serviceAreaType === 'cities' && !c.cities.length)) {
      throw new Error('Enter counties or cities for every selected service area.');
    }
    return coverage;
  }

  protected readonly otpForm =
    this.formBuilder.nonNullable.group({
      code: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\d{6}$/)
        ]
      ]
    });

  protected readonly isOtpLoading =
    this.otpService.isLoading;

  protected readonly attemptsRemaining =
    this.otpService.attemptsRemaining;

  protected readonly formattedTimeRemaining =
    this.otpService.formattedTimeRemaining;

  protected readonly formattedResendRemaining =
    this.otpService.formattedResendRemaining;

  protected readonly canResend =
    this.otpService.canResend;

  protected readonly isExpired =
    this.otpService.isExpired;

  protected onCategoryChange(
    event: Event
  ): void {
    const select =
      event.target as HTMLSelectElement;

    const category =
      select.value as ProfessionalCategory;

    this.selectedCategory.set(
      category || null
    );

    this.registrationForm.controls
      .professionalType
      .setValue('');

    this.registrationForm.controls
      .specialties
      .setValue([]);
  }

  protected toggleSpecialty(
    specialty: string,
    checked: boolean
  ): void {
    const control =
      this.registrationForm.controls
        .specialties;

    const selectedSpecialties = [
      ...control.value
    ];

    if (
      checked &&
      !selectedSpecialties.includes(
        specialty
      )
    ) {
      selectedSpecialties.push(specialty);
    }

    if (!checked) {
      const specialtyIndex =
        selectedSpecialties.indexOf(
          specialty
        );

      if (specialtyIndex >= 0) {
        selectedSpecialties.splice(
          specialtyIndex,
          1
        );
      }
    }

    control.setValue(
      selectedSpecialties
    );

    control.markAsTouched();
    control.markAsDirty();
  }

  protected isSpecialtySelected(
    specialty: string
  ): boolean {
    return this.registrationForm.controls
      .specialties
      .value
      .includes(specialty);
  }

  protected onPlanChange(): void {
    const paid = this.registrationForm.controls.subscriptionStatus.value === 'profile';
    const website = this.registrationForm.controls.website;
    const description = this.registrationForm.controls.description;

    website.setValidators(paid ? [
      Validators.required,
      Validators.pattern(/^https:\/\/[^\s/]+\.[^\s/]+(?:\/[^\s]*)?$/i)
    ] : []);
    description.setValidators(paid ? [
      Validators.required,
      Validators.minLength(40),
      Validators.maxLength(2000)
    ] : []);
    website.updateValueAndValidity();
    description.updateValueAndValidity();
  }

  protected onServiceAreaChange(): void {
    const serviceAreaType =
      this.registrationForm.controls
        .serviceAreaType
        .value;

    const serviceAreasControl =
      this.registrationForm.controls
        .serviceAreas;

    if (
      serviceAreaType === 'statewide'
    ) {
      serviceAreasControl.setValue('');
      serviceAreasControl.clearValidators();
    } else {
      serviceAreasControl.setValidators([
        Validators.required,
        Validators.maxLength(500)
      ]);
    }

    serviceAreasControl
      .updateValueAndValidity();
  }

  private readonly seo = inject(PageSeoService);
  private readonly platformId = inject(PLATFORM_ID);

  async ngOnInit(): Promise<void> {
    const stateSpecific = this.route.snapshot.paramMap.has('stateSlug');
    this.seo.setPage({
      title: 'List Your Real Estate Business | NavStreet Professional Directory',
      description: 'Connect with home buyers and sellers through the NavStreet professional directory. Create a free business listing or choose an enhanced profile.',
      canonicalUrl: 'https://navstreet.com/professionals/register/',
      noIndex: stateSpecific || this.route.snapshot.queryParamMap.has('upgrade')
    });
    // Never wait for browser authentication or load account data during prerender.
    if (!isPlatformBrowser(this.platformId)) {
      this.isCheckingExistingProfessional.set(false);
      return;
    }

    this.isCheckingExistingProfessional
      .set(true);

    try {
      /*
       * Wait for Firebase to finish restoring the
       * browser's existing authentication session.
       */
      if (this.authState.loading()) {
        await firstValueFrom(
          this.authenticationReady$
        );
      }

      const ownerUid =
        this.authState.uid();

      if (!ownerUid) {
        return;
      }

      const existingUser = await this.userRepository.getById(ownerUid);

      if (existingUser) {
        this.registrationForm.patchValue({
          firstName: existingUser.firstName ?? '',
          lastName: existingUser.lastName ?? '',
          email: existingUser.email ?? '',
          phone: this.formatExistingPhone(existingUser.phone ?? '')
        });
      }

      const existingProfessional =
        await this.professionalRepository
          .getProfessionalByOwnerUid(
            ownerUid
          );

      if (!existingProfessional) {
        return;
      }

      if (this.route.snapshot.queryParamMap.get('upgrade') === '1' &&
        existingProfessional.subscriptionStatus !== 'profile') {
        const coverage = existingProfessional.serviceStates?.length
          ? existingProfessional.serviceStates
          : [{
            stateSlug: existingProfessional.stateSlug,
            serviceAreaType: existingProfessional.serviceAreaType,
            counties: existingProfessional.counties,
            cities: existingProfessional.cities
          }];
        const primary = coverage[0];
        this.registrationForm.patchValue({
          stateSlug: existingProfessional.stateSlug,
          businessName: existingProfessional.businessName,
          email: existingProfessional.email,
          phone: this.formatExistingPhone(existingProfessional.phone),
          category: existingProfessional.category,
          professionalType: existingProfessional.professionalType,
          specialties: existingProfessional.specialties,
          serviceAreaType: primary.serviceAreaType,
          serviceAreas: (primary.serviceAreaType === 'counties'
            ? primary.counties : primary.serviceAreaType === 'cities'
              ? primary.cities : []).join(', '),
          subscriptionStatus: 'profile',
          website: existingProfessional.website ?? '',
          description: existingProfessional.description ?? ''
        });
        this.selectedCategory.set(existingProfessional.category);
        this.onPlanChange();
        return;
      }

      await this.redirectExistingProfessional(
        existingProfessional
      );
    } catch (error: unknown) {
      console.error(
        'Unable to check for an existing professional account:',
        error
      );

      this.errorMessage.set(
        'We could not check your existing business account. Please try again.'
      );
    } finally {
      this.isCheckingExistingProfessional
        .set(false);
    }
  }

  protected async prepareRegistration():
    Promise<void> {
    if (
      !this.canContinueRegistration() ||
      this.isOtpLoading() ||
      this.isCheckingExistingProfessional()
    ) {
      this.registrationForm
        .markAllAsTouched();

      this.focusFirstInvalidControl();

      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.isPreparingRegistration.set(true);

    try {
      const authenticatedUser =
        this.authService.currentUser;

      if (authenticatedUser) {
        const existingProfessional =
          await this.professionalRepository
            .getProfessionalByOwnerUid(
              authenticatedUser.uid
            );

        if (existingProfessional) {
          if (this.registrationForm.controls.subscriptionStatus.value === 'profile' &&
            existingProfessional.subscriptionStatus !== 'profile') {
            const values = this.registrationForm.getRawValue();
            if (!values.website.trim() || values.description.trim().length < 40 ||
              !this.uploadedLogoUrl()) {
              throw new Error('Complete your website, description (40+ characters), and upload your logo before payment.');
            }
            const saveDraft = httpsCallable(functions, 'saveProfessionalUpgradeDraft');
            await saveDraft({
              serviceStates: this.buildServiceStates(),
              website: values.website.trim(), description: values.description.trim(),
              logoUrl: this.uploadedLogoUrl()
            });
            await this.openProfessionalProfileCheckout();
          } else {
            await this.redirectExistingProfessional(existingProfessional);
          }
          return;
        }
      }

      const values =
        this.registrationForm.getRawValue();

      if (
        !values.category ||
        !values.professionalType
      ) {
        throw new Error(
          'Select a professional category and type.'
        );
      }

      if (values.subscriptionStatus === 'profile' &&
        (!values.website.trim() || values.description.trim().length < 40 ||
          !this.uploadedLogoUrl())) {
        throw new Error('Complete website, description (40+ characters), and upload your logo before payment.');
      }
      const serviceStates = this.buildServiceStates();
      const pendingRegistration:
        PendingProfessionalRegistration = {
        serviceStates,
        website: values.website.trim(),
        description: values.description.trim(),
        logoUrl: this.uploadedLogoUrl(),
        firstName:
          values.firstName.trim(),

        lastName:
          values.lastName.trim(),

        email:
          values.email
            .trim()
            .toLowerCase(),

        phone:
          values.phone.replace(/\D/g, ''),

        businessName:
          values.businessName.trim(),

        category:
          values.category,

        professionalType:
          values.professionalType,

        specialties: [
          ...values.specialties
        ],

        stateName:
          this.stateName(),

        stateAbbreviation:
          this.selectedState()!.abbreviation,

        stateSlug:
          this.stateSlug(),

        serviceAreaType:
          values.serviceAreaType,

        serviceAreas:
          values.serviceAreaType ===
            'statewide'
            ? []
            : values.serviceAreas
              .split(',')
              .map(
                serviceArea =>
                  serviceArea.trim()
              )
              .filter(Boolean),

        subscriptionStatus:
          values.subscriptionStatus,

        submissionCertified: true
      };

      this.pendingRegistration.set(
        pendingRegistration
      );

      sessionStorage.setItem(
        'pendingProfessionalRegistration',
        JSON.stringify(
          pendingRegistration
        )
      );

      this.otpService.clearError();

      await this.otpService.sendOtp(
        pendingRegistration.email
      );

      this.otpStep.set(true);

      this.successMessage.set(
        `We sent a six-digit verification ` +
        `code to ${pendingRegistration.email}.`
      );

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    } catch (error) {
      console.error(
        'Unable to begin professional registration:',
        error
      );

      this.errorMessage.set(
        this.getErrorMessage(
          error,
          'We could not send the verification code.'
        )
      );
    } finally {
      this.isPreparingRegistration.set(false);
    }
  }

  private formatExistingPhone(value: string): string {
    const digits = value.replace(/\D/g, '').slice(-10);
    return digits.length === 10
      ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
      : value;
  }

  protected formatPhoneNumber(
    event: Event
  ): void {
    const input =
      event.target as HTMLInputElement;

    const digits = input.value
      .replace(/\D/g, '')
      .slice(0, 10);

    let formattedValue = '';

    if (digits.length > 0) {
      formattedValue =
        `(${digits.slice(0, 3)}`;
    }

    if (digits.length >= 4) {
      formattedValue +=
        `) ${digits.slice(3, 6)}`;
    }

    if (digits.length >= 7) {
      formattedValue +=
        `-${digits.slice(6, 10)}`;
    }

    this.registrationForm.controls
      .phone
      .setValue(
        formattedValue,
        {
          emitEvent: false
        }
      );

    input.value = formattedValue;
  }

  protected formatOtpCode(
    event: Event
  ): void {
    const input =
      event.target as HTMLInputElement;

    const code = input.value
      .replace(/\D/g, '')
      .slice(0, 6);

    this.otpForm.controls.code.setValue(
      code,
      {
        emitEvent: false
      }
    );

    input.value = code;
  }

  protected async verifyCode():
    Promise<void> {
    const pendingRegistration =
      this.pendingRegistration();

    if (
      this.otpForm.invalid ||
      this.isOtpLoading() ||
      this.isCompletingVerification() ||
      !pendingRegistration
    ) {
      this.otpForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.isCompletingVerification.set(true);

    try {
      const code =
        this.otpForm.controls.code.value;

      await this.otpService.verifyOtp(
        pendingRegistration.email,
        code
      );

      const firebaseUser =
        this.authService.currentUser;

      if (!firebaseUser) {
        throw new Error(
          'Authentication succeeded but no Firebase user was found.'
        );
      }

      const authenticatedEmail =
        firebaseUser.email
          ?.trim()
          .toLowerCase();

      if (
        authenticatedEmail !==
        pendingRegistration.email
      ) {
        throw new Error(
          'The authenticated email does not match the professional registration email.'
        );
      }

      const existingUser =
        await this.userRepository.getById(
          firebaseUser.uid
        );

      if (!existingUser) {
        await this.createUserProfile(
          firebaseUser.uid,
          pendingRegistration
        );
      } else {
        await this.userRepository.update(
          firebaseUser.uid,
          {
            emailVerified: true,
            lastLoginAt: new Date(),
            updatedAt: new Date()
          }
        );
      }

      await this.accountState.refresh();

      if (!this.accountState.isActive()) {
        throw new Error(
          'Your NavStreet account could not be activated.'
        );
      }

      /*
       * Check again after authentication. This prevents
       * an existing business owner from creating another
       * professional listing through a second registration.
       */
      const existingProfessional =
        await this.professionalRepository
          .getProfessionalByOwnerUid(
            firebaseUser.uid
          );

      if (existingProfessional) {
        sessionStorage.removeItem(
          'pendingProfessionalRegistration'
        );

        this.pendingRegistration.set(null);
        this.otpService.reset();

        await this.redirectExistingProfessional(
          existingProfessional
        );

        return;
      }

      const counties =
        pendingRegistration.serviceAreaType ===
          'counties'
          ? pendingRegistration.serviceAreas
          : [];

      const cities =
        pendingRegistration.serviceAreaType ===
          'cities'
          ? pendingRegistration.serviceAreas
          : [];

      if (pendingRegistration.subscriptionStatus === 'profile') {
        pendingRegistration.logoUrl = this.uploadedLogoUrl();
      }

      const createProfessionalRegistration =
        httpsCallable<
          CreateProfessionalRegistrationRequest,
          CreateProfessionalRegistrationResult
        >(
          functions,
          'createProfessionalRegistration'
        );

      const registrationResult =
        await createProfessionalRegistration({
          businessName:
            pendingRegistration.businessName,

          category:
            pendingRegistration.category,

          professionalType:
            pendingRegistration.professionalType,

          specialties:
            pendingRegistration.specialties,

          stateName:
            pendingRegistration.stateName,

          stateAbbreviation:
            pendingRegistration.stateAbbreviation,

          stateSlug:
            pendingRegistration.stateSlug,

          serviceAreaType:
            pendingRegistration.serviceAreaType,

          counties,
          cities,

          phone:
            pendingRegistration.phone,

          email:
            pendingRegistration.email,

          submissionCertified: true,
          plan: pendingRegistration.subscriptionStatus,
          serviceStates: pendingRegistration.serviceStates,
          website: pendingRegistration.website,
          description: pendingRegistration.description,
          logoUrl: pendingRegistration.logoUrl
        });

      if (
        registrationResult.data.alreadyExists
      ) {
        const existingProfessional =
          await this.professionalRepository
            .getProfessionalByOwnerUid(
              firebaseUser.uid
            );

        if (!existingProfessional) {
          throw new Error(
            'Your existing business registration could not be loaded.'
          );
        }

        sessionStorage.removeItem(
          'pendingProfessionalRegistration'
        );

        this.pendingRegistration.set(null);
        this.otpService.reset();

        await this.redirectExistingProfessional(
          existingProfessional
        );

        return;
      }

      sessionStorage.removeItem(
        'pendingProfessionalRegistration'
      );

      this.pendingRegistration.set(null);

      if (
        pendingRegistration.subscriptionStatus ===
        'profile'
      ) {
        await this.openProfessionalProfileCheckout();
        return;
      }

      this.otpStep.set(false);
      this.verificationComplete.set(true);

      this.successMessage.set(
        'Your email has been verified and your professional directory listing is active.'
      );

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    } catch (error: unknown) {
      console.error(
        'Unable to verify professional registration:',
        error
      );

      this.errorMessage.set(
        this.getErrorMessage(
          error,
          'We could not verify the code.'
        )
      );
    } finally {
      this.isCompletingVerification.set(false);
    }
  }

  protected async resendCode():
    Promise<void> {
    const pendingRegistration =
      this.pendingRegistration();

    if (
      !pendingRegistration ||
      !this.canResend() ||
      this.isOtpLoading()
    ) {
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');

    try {
      await this.otpService.sendOtp(
        pendingRegistration.email
      );

      this.otpForm.reset();

      this.successMessage.set(
        'A new verification code has been sent.'
      );
    } catch (error: unknown) {
      this.errorMessage.set(
        this.getErrorMessage(
          error,
          'We could not resend the code.'
        )
      );
    }
  }

  protected changeEmail(): void {
    this.otpService.reset();
    this.otpForm.reset();

    this.otpStep.set(false);
    this.verificationComplete.set(false);

    this.errorMessage.set('');
    this.successMessage.set('');

    sessionStorage.removeItem(
      'pendingProfessionalRegistration'
    );
  }

  protected getServiceAreaLabel(): string {
    const serviceAreaType =
      this.registrationForm.controls
        .serviceAreaType
        .value;

    switch (serviceAreaType) {
      case 'counties':
        return 'Counties served';

      case 'cities':
        return 'Cities served';

      case 'statewide':
      default:
        return 'Statewide';
    }
  }

  private async redirectExistingProfessional(
    professional: ProfessionalUser
  ): Promise<void> {
    sessionStorage.removeItem(
      'pendingProfessionalRegistration'
    );

    this.pendingRegistration.set(null);

    if (
      professional.subscriptionStatus ===
      'profile'
    ) {
      await this.router.navigate([
        '/professionals',
        professional.stateSlug,
        'profile',
        'setup'
      ]);

      return;
    }

    await this.router.navigate([
      '/dashboard'
    ]);
  }

  private async openProfessionalProfileCheckout():
    Promise<void> {
    const createCheckoutSession =
      httpsCallable<
        void,
        ProfessionalProfileCheckoutResult
      >(
        functions,
        'createProfessionalProfileCheckoutSession'
      );

    const result =
      await createCheckoutSession();

    const checkoutUrl =
      result.data.checkoutUrl?.trim();

    if (!checkoutUrl) {
      throw new Error(
        'Stripe did not return a secure payment URL.'
      );
    }

    window.location.assign(
      checkoutUrl
    );
  }

  private async createUserProfile(
    uid: string,
    registration:
      PendingProfessionalRegistration
  ): Promise<void> {
    await this.userRepository.create({
      uid,

      firstName:
        registration.firstName,

      lastName:
        registration.lastName,

      displayName:
        `${registration.firstName} ` +
        `${registration.lastName}`,

      email:
        registration.email,

      phone:
        registration.phone,

      photoURL: null,

      emailVerified: true,

      status: 'active',

      createdAt: new Date(),
      updatedAt: new Date(),
      lastLoginAt: new Date()
    });
  }

  private getErrorMessage(
    error: unknown,
    fallback: string
  ): string {
    if (
      error instanceof Error &&
      error.message
    ) {
      return error.message;
    }

    return fallback;
  }

  private focusFirstInvalidControl(): void {
    window.setTimeout(() => {
      const firstInvalidElement =
        document.querySelector<HTMLElement>(
          [
            '.professional-registration input.ng-invalid',
            '.professional-registration select.ng-invalid',
            '.professional-registration textarea.ng-invalid'
          ].join(', ')
        );

      firstInvalidElement?.focus();
    });
  }

  ngOnDestroy(): void {
    this.otpService.reset();
  }
}
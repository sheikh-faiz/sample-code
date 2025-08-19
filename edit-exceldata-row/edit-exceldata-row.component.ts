import { ShipDetails } from './../../../models/PickUpJson.model';
import { CurrencyModel } from 'src/app/models/brand.model';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  PLATFORM_ID,
  SimpleChanges,
} from '@angular/core';
import {
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {
  ContactNameValidator,
  EnglishCharactervalidators,
  phonevalidatecharacter,
} from 'src/app/components/pickup-form/pickup-form-validator';
import { ApiService } from 'src/app/services/api.service';
import { EventEmitterService } from 'src/app/services/event-emitter.service';
import { FunctionsService } from 'src/app/services/functions.service';
import { GoogleSearchAddressService } from 'src/app/services/google_search_address.service';
import { isPlatformBrowser } from '@angular/common';
import { TranslateEmitterService } from 'src/app/services/translateemitter.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiResponse } from 'src/app/models/resposne.model';

@Component({
  selector: 'app-edit-exceldata-row',
  templateUrl: './edit-exceldata-row.component.html',
  styleUrls: ['./edit-exceldata-row.component.scss'],
  //changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditExceldataRowComponent implements OnInit, OnChanges {
  @Input() set rates(val) {
    if (val) {
      setTimeout(() => {
        this.item.rates = val
      }, 10)
    }
  }
  @Input() item!: any;
  @Input() manufacturedCountries!: any;
  @Input() excelGroupId!: any;
  @Input() index!: any;
  @Input() selectedCurrency!: any;
  @Input() invoice_type!: any;
  @Input() historyReq!: any;
  @Input() weights!: any;
  @Input() status: any = [];
  @Input() storeName: string = '';
  @Input() source: string = '';
  @Input() addTofav: boolean = true;
  @Input() isStore: boolean = false;
  @Input() isSDK: boolean = false;
  @Input() isShowStoreOrder: boolean = true;
  @Input() isQuickOrder: boolean = false;
  @Input() showChargeService!: any;
  @Input() set globalCoupon(val) {
    this.parentCoupon = val
  };
  parentCoupon: string = ''
  @Input() runFormValidation: boolean = false;
  totalWeightModel: number = 0;
  phoneLength = 12;
  totalDimensionalWeightModel: number = 0;
  @Output() excelRowUpdated = new EventEmitter();
  @Output() hideExcelEdit = new EventEmitter();
  @Output() chooseServiceEmmiter = new EventEmitter();
  @Output() calculateRowEmmitter = new EventEmitter();
  @Output() calculateRowAllEmmitter = new EventEmitter();
  @Output() sendRowParcelEmmitter = new EventEmitter();
  @Output() setUpPickupEmmitter = new EventEmitter();
  @Output() refereshRowEmit = new EventEmitter();
  private unsubscribe$: Subject<any> = new Subject<any>();
  public postalCodeFormatPattern: any = '';
  public shipping_resaon: boolean = false;
  public Insurance: boolean = false;
  public Vat_TaxId_valid: boolean = false;
  public selectedCurrencyObject = {
    code: '',
    currencyId: 0,
    rate: 0,
    symbol: '',
  };
  public enums: any;
  public enumsReceived = false;
  choosePickup: boolean = false;
  public fromContact: any = this.fb.group({
    contactDetails: this.fb.group({
      city: [
        '',
        [Validators.required, EnglishCharactervalidators.validatecharacter],
      ],
      state: [''],
      newState: [''],
      street: [
        '',
        [Validators.required, EnglishCharactervalidators.validatecharacter],
      ],
      houseNumber: [''],
      additionalInstructions: [''],
      postalCode: [''],
      contactPerson: [
        '',
        [Validators.required, ContactNameValidator.contactvalidatecharacter],
      ],
      name: [''],
      email: [''],
      phone: [''],
      phone2: [''],
      phonePrefix: ['+1', []],
      phonePrefix2: ['+1', []],
      country: ['', [Validators.required]],
      isResident: [],

    }),
    nickname: [''],
  });
  fromMyContact: number = 1;
  toMyContact: number = 2;
  public toContact: any = this.fb.group({
    contactDetails: this.fb.group({
      city: [
        '',
        [Validators.required, EnglishCharactervalidators.validatecharacter],
      ],
      state: [''],
      newState: [''],
      street: [
        '',
        [Validators.required, EnglishCharactervalidators.validatecharacter],
      ],
      houseNumber: [''],
      additionalInstructions: [''],
      postalCode: [''],
      contactPerson: [
        '',
        [Validators.required, ContactNameValidator.contactvalidatecharacter],
      ],
      name: [''],
      email: [''],
      phone: [''],
      phone2: [''],
      phonePrefix: ['+1', []],
      phonePrefix2: ['+1', []],
      country: ['', [Validators.required]],
      isResident: [],

    }),
    nickname: [''],
  });
  @Input() apiRequestParams!: any;
  date!: { year: number; month: number };
  public dateDropdownState: boolean = false;
  message: string = '';
  public estimatePackage: any = {
    estimatePackageValue: '',
  };
  public postalcodeformat!: any;
  totalBillingWeight: any = 0;
  public paymentJson: any = {
    depositType: 'buy',
    courierId: '',
    pickupId: '',
    pickupType: '',
    processorId: 1,
    ReceiptDetails: {
      vat: '',
      name: '',
      address: '',
      sendToEmail: '',
    },
  };
  packageData: any = { parcelData: [], weights: [] };
  userEmail: any = '';
  userId: any = '';
  showPopUp: boolean = false;
  showPopUpDisplay: boolean = false;
  isCouponVarifies: boolean = false;
  shippingDetail!: any;
  parameter: boolean = false;
  user_permission: any = [];
  isShowAll: boolean = true
  isStoreToken: boolean = false
  requiredFiled: any = {
    description: false,
    customValue: false,
    weight: false,
    height: false,
    width: false,
    length: false,
    quantity: false,
  };

  constructor(
    @Inject(PLATFORM_ID) private platformId: any,
    private apiService: ApiService,
    public eventEmitterService: EventEmitterService,
    private fb: UntypedFormBuilder,
    private functionsService: FunctionsService,
    private cdref: ChangeDetectorRef,
    public translate: TranslateService,
    private translateEmitterService: TranslateEmitterService,
    public router: Router,
    private route: ActivatedRoute,


  ) {
    try {
      console.log('pppp', this.item,)
      this.route.queryParams.subscribe((params) => {

        if (params.showall) {

          this.isShowAll = params.showall != 'false'
          console.log('pppp', this.isShowAll)
        }
        if (params.storeToken) {
          this.isStoreToken = true
        }
      });
      if (isPlatformBrowser(this.platformId)) {
        this.user_permission = this.functionsService.getPermissions();
      }
      this.user_permission?.forEach((e) => {
        if (e.name == 'Need Pickup' || e.name == 'No Need Pickup') {
        }
        if (e.name == 'No Need Pickup') {
          this.choosePickup = true;
          this.paymentJson.pickupType = '3';
        }
      });
      this.eventEmitterService.loadContactData.subscribe((e: any) => {
        if (e.destinationType) {
          this.setLoadedContactValue(e);
        }
      });
      this.eventEmitterService.onUpdateCoupon
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((e) => {
          if (e != '') {
            this.isCouponVarifies = true;
            this.item.clientJson.ShipDetails.coupon = e;
          }
        });
      this.eventEmitterService.currencyEnums
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((enums: any) => {
          this.allCurrency = enums;
          this.parcelCurrency = {
            ...this.allCurrency.find(
              (e) =>
                e.code ==
                this.item.clientJson.ShipDetails.estimatePackageValueCurrency
            )
          }
        });
    } catch (e) {
      console.log(e)
    }
    eventEmitterService.subsSelectedCurrency =
      eventEmitterService.invokeSelectedCurrency
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((currencyobject: string) => {
          if (currencyobject != undefined) {
            this.selectedCurrencyObject.symbol = currencyobject['symbol'];
            this.selectedCurrencyObject.rate = currencyobject['rate'];
            this.selectedCurrencyObject.currencyId =
              currencyobject['currencyId'];
            this.selectedCurrencyObject.code = currencyobject['code'];
          }
        });
    eventEmitterService.selectedCurrency
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((currencyobject) => {
        if (currencyobject != undefined) {
          this.selectedCurrencyObject.symbol = currencyobject['symbol'];
          this.selectedCurrencyObject.rate = currencyobject['rate'];
          this.selectedCurrencyObject.currencyId = currencyobject['currencyId'];
          this.selectedCurrencyObject.code = currencyobject['code'];
        }
      });
    eventEmitterService.currencyEnums
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((enums: any) => {
        this.enums = enums;
        this.enumsReceived = true;
      });
  }
  allCurrency: any;
  showCountryTo: boolean = false;
  collectionDate!: NgbDateStruct;
  collectionDateSelected: boolean = false;
  public minDate: any = {};
  public maxDate: any = {};
  countryList: any;
  countryShow: any = [];
  i: any = 0;
  weightUnit: string = '';
  heightUnit: string = '';
  updateval: any;
  errorMessage: string = '';
  public dutyAndTaxesSelectedObject: any = {};
  recReq: any = {};
  showRecipt: boolean = false;
  public dutyAndTaxesArray: any = [
    { id: 1, code: 'DDU', name: 'Delivered Duty Unpaid (DDU)' },
  ];
  shippingReason: any = [
    { name: 'Gift' },
    { name: 'Commercial' },
    { name: 'Document' },
    { name: 'Repair' },
    { name: 'Sample' },
    { name: 'Sold' },
    { name: 'Not Sold' },
  ];
  inputAddressFromModel: any = null;
  inputAddressFrom!: any;
  inputAddressToModel: any = null;
  inputAddressTo!: any;
  public permissions: any = [];
  public totalSummary: any;
  async ngOnInit() {
    // console.log('item ßddd',this.item);
    const storeToken: string = this.route.snapshot.queryParamMap.get('storeToken'); 

    try {
      console.log('dddd', this.item)
      if (isPlatformBrowser(this.platformId)) {
        this.userEmail = localStorage.getItem('userEmail');
        this.userId = localStorage.getItem('userId');
      }
      this.countryList = await this.functionsService.manageLoadJson(
        `/assets/country-phone-prefixes.json`,
        'country_phone_prifixes_json'
      );

      // console.log(
      //   '----------------',
      //   this.item
      // );
      // console.log('fff==',this.apiRequestParams[this.index])
      // get price for showing in choosend service value in coupon
      const rate = this.item.rates?.data?.find((e: any) => e.courierId == this.item.choosenService)
      if (this.item.clientJson && this.item.clientJson.ShipDetails && rate) {
        this.item.clientJson.ShipDetails = { ...this.item.clientJson.ShipDetails, ...rate }
      }
      if (this.item?.clientJson?.ShipDetails?.TotalsSummary) {
        this.totalSummary = JSON.parse(this.item?.clientJson?.ShipDetails?.TotalsSummary || '{}')
        console.log(this.totalSummary, this.item)
      }
      this.translate
        .get('common.pick_up.Vat Number')
        .subscribe((translatedString) => {
          this.vat_text = translatedString;
        });
      let estimatePackageValueCurrency =
        this.item.clientJson.ShipDetails.estimatePackageValueCurrency;
      estimatePackageValueCurrency = estimatePackageValueCurrency
        ? estimatePackageValueCurrency
        : 'USD';
      this.parcelCurrency = {
        ...this.allCurrency.find(
          (e) => e.code == estimatePackageValueCurrency
        )
      };
      //console.log('hhhh', this.parcelCurrency, this.allCurrency);
      setTimeout(() => {
        this.phoneLength = 18;
        this.fromContact
          .get('contactDetails')
          .get('phone')
          .setValidators([
            Validators.required,
            phonevalidatecharacter(this.phoneLength),
          ]);
        this.toContact
          .get('contactDetails')
          .get('phone')
          .setValidators([
            Validators.required,
            phonevalidatecharacter(this.phoneLength),
          ]);
        this.fromContact
          .get('contactDetails')
          .get('phone')
          .updateValueAndValidity();
        this.toContact
          .get('contactDetails')
          .get('phone')
          .updateValueAndValidity();
        this.cdref.detectChanges()
      }, 10);

      this.i = this.index;
      this.permissions = this.functionsService.getPermissions();
      if (this.isPermitted('ddp')) {
        this.dutyAndTaxesArray.push({
          id: 1,
          code: 'DDP',
          name: 'Delivery Duty Paid (DDP)',
        });
      }
      if(this.item.clientJson.ShipDetails){
        this.item.clientJson.ShipDetails.Packages = this.item.clientJson.ShipDetails?.Packages.map((e)=>{
          if(this.courierType=='isrealpost'){
            e.quantity = '1'
          }
          return e
        })
      }
      
      this.packageData = {
        parcelData: this.item.clientJson.ShipDetails?.Packages,
        weights: this.item.weights,
      };
      this.shippingDetail = { ...this.item.clientJson.ShipDetails };
      this.dutytaxesvalues.federalIdentification =
        this.shippingDetail.federalIdentification;

      if (this.dutytaxesvalues.federalIdentification == 'IOSS') {
        this.translate
          .get('common.pick_up.IOSS Number')
          .subscribe((translatedString) => {
            this.vat_text = translatedString;
          });
      } else {
        this.translate
          .get('common.pick_up.Vat Number')
          .subscribe((translatedString) => {
            this.vat_text = translatedString;
          });
      }
      if (
        this.item.clientJson.ShipDetails &&
        this.item.clientJson.ShipDetails?.unitOfMeasurement
      ) {
        const units =
          this.item.clientJson.ShipDetails?.unitOfMeasurement.split('_');
        this.weightUnit = units[1];
        this.heightUnit = units[0];
        this.dutyAndTaxesSelectedObject = this.dutyAndTaxesArray.filter((e) => {
          return e.code == this.item.clientJson.ShipDetails.dutyAndTaxesType;
        });
      }

      if (!this.isStore) {
        this.recReq = {
          action: 'GetExcelReceiptDetails',
          excelGroupId: this.item.excelGroupId,
          msIds: this.item.msId,
        };
      }
      this.calculateTotalBilling(); 
      if (this.runFormValidation) {
        setTimeout(() => {
          this.validateForm(this.fromContact);
          this.validateForm(this.toContact);
          // console.log(this.fromContact.valid, this.toContact.valid)
          if (!this.fromContact.valid) {
            this.showCollection = true
          }
          if (!this.toContact.valid) {
            this.showDelivery = true
          }
          // console.log(this.fromContact, this.toContact, this.showCollection)
          this.cdref.detectChanges()
        }, 100)



        const val = this.item.clientJson.ShipDetails.Packages;
        const p = this.parcelValidation(val)
        this.isGenerateRequest = true;
        this.requiredFiled.customValue = true;
      }
      this.paymentJson.ReceiptDetails.address = this.item.receiptAddres;
      this.paymentJson.ReceiptDetails.name = this.item.receiptName;
      this.paymentJson.ReceiptDetails.sendToEmail = this.item.receiptSendToEmail;
      this.paymentJson.ReceiptDetails.vat = this.item.receiptVat;
      this.parcelInfo.declaredInsuranceValue = this.item.clientJson.ShipDetails.insuranceAmount
      if (
        this.item.clientJson.ShipDetails.insuranceAmount != '' &&
        this.item.clientJson.ShipDetails.insuranceAmount != null &&
        this.item.clientJson.ShipDetails.insuranceAmount > 0
      ) {
        this.insureGoods = true;
      } else {
        this.item.clientJson.ShipDetails.insuranceAmount = '';
      }
      if (this.item.isReferesh) {
        setTimeout(() => {
          const objDiv = document.getElementById('content_body_model');
          objDiv.scrollTop = objDiv.scrollHeight;
        }, 0);
      }
      setTimeout(() => {
        this.showRecipt = true;
      }, 10);
      if (this.item.receiptDetails) {
        try {
          this.paymentJson.ReceiptDetails = JSON.parse(this.item.receiptDetails);
        } catch (e) {
          console.log(e);
        }
      }
    } catch (e) {
      console.log(e)
    }
    this.enumsData = JSON.parse(localStorage.getItem('enumsData'));
      const imagesArray = this.enumsData.data[0];
      imagesArray.forEach((imageItem) => {
        if (imageItem.courierId == this.item.courierId) {
          this.courierType = imageItem.parent.toLowerCase();
        }
      });

  }
  enumsData: any = []
  hide() {
    this.hideExcelEdit.emit();
  }

  chooseServiceFromChildComponent(e: any) {
    // get price for showing in choosend service value in coupon
    const rate = this.item.rates?.data?.find((e: any) => e.courierId == this.item.choosenService)
    if (this.item.clientJson && this.item.clientJson.ShipDetails && rate) {
      this.item.clientJson.ShipDetails = { ...this.item.clientJson.ShipDetails, ...rate }
    }
    this.updateval = Math.random()
    this.chooseServiceEmmiter.emit(e);
  }
  calculateRowEmmitterFnc(e: any) {
    this.calculateRowEmmitter.emit(e);
  }
  validateForm(rform: UntypedFormGroup, validate: boolean = true) {
    Object.keys(rform.get('contactDetails')['controls']).forEach((field) => {
      const contactDetailcontrol = rform.get('contactDetails').get(field);
      if (contactDetailcontrol.status != 'VALID') {
      }
      if (
        field == 'postalCode' &&
        contactDetailcontrol.value == '' &&
        !this.isStore
      ) {
        //contactDetailcontrol.setErrors({ postalcodevalidator: true });
      }
      if (this.isStore && !validate) {
        //contactDetailcontrol.setErrors(null);
      } else {
        contactDetailcontrol.markAsTouched({ onlySelf: true });
      }
    });
  }
  insuranceChecker() {
    if (
      this.item.clientJson.ShipDetails.insuranceAmount == '' ||
      this.item.clientJson.ShipDetails.insuranceAmount == null
    ) {
      this.item.clientJson.ShipDetails.insuranceAmount = 0;
    }
  }
  calculateRowAllEmit(e: any) {
    // save api
    try {
      this.errorMessage = '';
      this.message = '';
      this.apiRequestParams[this.index].loader = true;
      this.validateForm(this.fromContact, false);
      this.validateForm(this.toContact, false);
      console.log('wrwer', this.showCollection)
      if (!this.fromContact.valid) {
        this.showCollection = true
      }
      if (!this.toContact.valid) {
        this.showDelivery = true
      }
      console.log(this.fromContact, this.toContact, this.showCollection)

      const val = this.item.clientJson.ShipDetails.Packages;
      console.log('fff', this.fromContact, this.toContact);
      this.isGenerateRequest = true;
      const { customValue, packageError } = this.parcelValidation(val);
      console.log(packageError, this.item, this.fromContact, this.toContact);

      if (this.fromContact.valid && this.toContact.valid && !packageError) {
        this.item.clientJson.ShipDetails.estimatePackageValueCurrency =
          this.parcelCurrency.code;
        this.isGenerateRequest = false;
        const date = `${this.apiRequestParams[this.index].datepicker.year}-${this.apiRequestParams[this.index].datepicker.month
          }-${this.apiRequestParams[this.index].datepicker.day}`;
        this.apiRequestParams[this.index].pickupDate = date;

        this.item.clientJson.ShipDetails.isSelected = 1;
        this.item.clientJson.ShipDetails.Shipper =
          this.fromContact.get('contactDetails').value;
        this.item.clientJson.ShipDetails.Recipient =
          this.toContact.get('contactDetails').value;
        if (this.item.clientJson.ShipDetails.Recipient.city == '') {
          this.item.clientJson.ShipDetails.Recipient.isCountryOnly = true;
        }
        if (this.item.clientJson.ShipDetails.Shipper.city == '') {
          this.item.clientJson.ShipDetails.Shipper.isCountryOnly = true;
        }
        this.insuranceChecker();
        const req = this.item.clientJson;
        req.ShipDetails.currency = this.selectedCurrency.code
        req.ShipDetails.estimatePackageValue =
          this.estimatePackage.estimatePackageValue;
        req.ShipDetails.currency = this.selectedCurrency.code;
        // req.ShipDetails.federalIdentification = this.dutytaxesvalues.federalIdentification;
        req.ShipDetails.federalIdentification = 'vat';
        if (!req.ShipDetails.EstimatedDeliveryDate) {
          req.ShipDetails.EstimatedDeliveryDate = {}
        }
        req.ShipDetails.EstimatedDeliveryDate.pickupDate = date;
        console.log(this.apiRequestParams, this.index);
        req.ShipDetails.EstimatedDeliveryDate.pickupTime =
          this.apiRequestParams[this.index].pickupTime;
        req.ShipDetails.insuranceAmount = null
        console.log(this.insureGoods)
        if (this.insureGoods) {
          req.ShipDetails.insuranceAmount = this.parcelInfo.declaredInsuranceValue;
        }
        req.ShipDetails.signature = this.signatureValue;
        req.ShipDetails.signature = this.signatureValue;
        let actionRequest;
        req.ShipDetails.isBusiness = 'true';

        if (this.item.clientJson.ShipDetails.systemType == 3) {
          req.ShipDetails.isSelected = 1;
          req.ShipDetails.msId = this.item.msId;
          actionRequest = {
            action: 'SaveStoreChanges',
            storeId: this.item.storeId,
            msId: this.item.msId,
            clientJson: { ...req },
          };
          if (this.isStore) {
            this.calculateRowAllEmmitter.emit(e);
            return
          }

        } else if (this.source == 'multishipment') {
          req.ShipDetails.isSelected = 1;
          actionRequest = {
            action: 'SaveMultipleShipmentsChanges',
            clientJson: { ...req },
            groupId: this.item.groupId,
            msId: this.item.msId,
            receiptVat: this.paymentJson.ReceiptDetails.vat,
            receiptName: this.paymentJson.ReceiptDetails.name,
            receiptAddres: this.paymentJson.ReceiptDetails.address,
            receiptSendToEmail: this.paymentJson.ReceiptDetails.sendToEmail,
          };
        } else {
          actionRequest = {
            action: 'SaveExcelChanges',
            excelGroupId: this.excelGroupId,
            msId: this.item.msId,
            clientJson: { ...req },
          };
        }
        this.apiService
          .executeRequest(actionRequest)
          .subscribe((response: any) => {
            // console.log(response);
            if (response.errors.code == 0) {
              const data = response.data[0][0];
              data.clientJson = JSON.parse(data.clientJson);
              try {
                data.rates = JSON.parse(data.rates);
                data.rates =
                  typeof data.rates == 'string'
                    ? JSON.parse(data.rates)
                    : data.rates;
                data.rates.data?.sort(
                  (a, b) => a.totalPrice_USD - b.totalPrice_USD
                );
              } catch (e) {
                //data.rates = null
              }
              this.item = data;
              console.log(data)

              this.message = 'Save Successfully';
              //this.excelRowUpdated.emit();
              this.shipping_resaon = false;
              // this.apiRequestParams[this.index].loader = false;
              // console.log('sdfdsf', this.apiRequestParams)

              this.calculateRowAllEmmitter.emit(e);

            } else {
              this.apiRequestParams[this.index].loader = false;
              this.errorMessage = response.errors.msg;
              console.log(this.errorMessage);
              this.cdref.detectChanges();
            }
          });
      } else {
        this.apiRequestParams[this.index].loader = false;
      }
    } catch (e) {
      console.log(e);
    }
    // end seve api
  }
  successMsg: string = ''
  setUpPickupEmmitterFnc(e: any) {
    // save api
    this.errorMessage = '';
    this.message = '';
    this.successMsg = '';
    this.insuranceChecker();
    this.item.clientJson.ShipDetails.estimatePackageValueCurrency =
      this.parcelCurrency.code;
    this.item.clientJson
    const req = { ...this.item.clientJson };
    req.pickupType = this.paymentJson.pickupType;
    req.ShipDetails.currency = this.selectedCurrency.code;
    req.ShipDetails.estimatePackageValue =
      this.estimatePackage.estimatePackageValue;
    req.ShipDetails.currency = this.selectedCurrency.code;
    const date = `${this.apiRequestParams[this.index].datepicker.year}-${this.apiRequestParams[this.index].datepicker.month
      }-${this.apiRequestParams[this.index].datepicker.day}`;
    this.apiRequestParams[this.index].pickupDate = date;
    req.ShipDetails.EstimatedDeliveryDate.pickupDate = date;
    req.ShipDetails.EstimatedDeliveryDate.pickupTime =
      this.apiRequestParams[this.index].pickupTime;
    req.ShipDetails.pickupType = this.paymentJson.pickupType;
    let actionRequest;
    req.ShipDetails.federalIdentification = 'vat';

    console.log(this.item);
    req.ShipDetails.isBusiness = 'true';

    let storeId = this.item.storeId
    if (this.item.clientJson.ShipDetails.systemType == 3) {
      req.ShipDetails.isSelected = 1;
      actionRequest = {
        action: 'SaveStoreChanges',
        storeId: this.item.storeId,
        msId: this.item.msId,
        clientJson: { ...req },
      };
    } else if (this.source == 'multishipment') {
      req.ShipDetails.isSelected = 1;
      actionRequest = {
        action: 'SaveMultipleShipmentsChanges',
        clientJson: { ...req },
        groupId: this.item.groupId,
        msId: this.item.msId,
        receiptVat: this.paymentJson.ReceiptDetails.vat,
        receiptName: this.paymentJson.ReceiptDetails.name,
        receiptAddres: this.paymentJson.ReceiptDetails.address,
        receiptSendToEmail: this.paymentJson.ReceiptDetails.sendToEmail,
      };
    } else {
      actionRequest = {
        action: 'SaveExcelChanges',
        excelGroupId: this.excelGroupId,
        msId: this.item.msId,
        clientJson: { ...req },
      };
    }
    this.apiService.executeRequest(actionRequest).subscribe((response: any) => {
      if (response.errors.code == 0) {
        const data = response.data[0][0];
        data.clientJson = JSON.parse(data.clientJson);
        data.rates = JSON.parse(data.rates);
        this.item = data;
        this.message = 'Save Successfully';
        this.shipping_resaon = false;
        if (this.item.clientJson.ShipDetails.systemType == 3) {
          this.item.storeId = storeId
        }
        //this.excelRowUpdated.emit();
        if (!e.onlySave) {
          this.setUpPickupEmmitter.emit(e);
        } else {

        }

        // this.pickupApi(e);
      } else {
        this.errorMessage = response.errors.msg;
        this.item.error = response.errors.msg;
      }
    });
    // end seve api
  }
  pickupApi(e) {
    this.errorMessage = '';
    this.message = '';
    this.insuranceChecker();
    this.item.clientJson.ShipDetails.estimatePackageValueCurrency =
      this.parcelCurrency.code;

    const req = this.item.clientJson;
    req.ShipDetails.currency = this.selectedCurrency.code;
    let actionRequest;
    req.ShipDetails.isSelected = 1;
    req.ShipDetails.pickupTime = this.apiRequestParams[this.index].pickupTime;
    console.log(this.item);
    req.ShipDetails.federalIdentification = 'vat';
    req.ShipDetails.isBusiness = 'true';

    if (this.item.clientJson.ShipDetails.systemType == 3) {
      req.ShipDetails.isSelected = 1;
      actionRequest = {
        action: 'SaveStoreChanges',
        storeId: this.item.storeId,
        msId: this.item.msId,
        clientJson: { ...req },
      };
    } else if (this.source == 'multishipment') {
      actionRequest = {
        action: 'SaveMultipleShipmentsChanges',
        clientJson: { ...req },
        groupId: this.item.groupId,
        msId: this.item.msId,
        receiptVat: this.paymentJson.ReceiptDetails.vat,
        receiptName: this.paymentJson.ReceiptDetails.name,
        receiptAddres: this.paymentJson.ReceiptDetails.address,
        receiptSendToEmail: this.paymentJson.ReceiptDetails.sendToEmail,
      };
    } else {
      actionRequest = {
        action: 'SaveExcelChanges',
        excelGroupId: this.excelGroupId,
        msId: this.item.msId,
        clientJson: { ...req },
      };
    }

    this.apiService.executeRequest(actionRequest).subscribe((response: any) => {
      if (response.errors.code == 0) {
        const data = response.data[0][0];
        data.clientJson = JSON.parse(data.clientJson);
        data.rates = JSON.parse(data.rates);
        this.item = data;
        this.message = 'Save Successfully';
        //this.excelRowUpdated.emit();
        this.setUpPickupEmmitter.emit(e);
        this.shipping_resaon = false;
      } else {
        this.errorMessage = response.errors.msg;
        this.item.error = response.errors.msg;
      }
    });
  }
  parcelValidation(val) {
    let customValue = false;
    let packageError = false;
    var parcelMeasurement = [
      'quantity',
      'weight',
      'height',
      'width',
      'length',
      'customValue',
      // 'description',
    ];
    val.forEach((element) => {
      if (
        (element.customValue == '' || element.customValue == null) &&
        this.item.clientJson.ShipDetails.shippingTypeId == 1
      ) {
        customValue = true;
      }
      if (this.item.clientJson.ShipDetails.shippingTypeId == 2) {
        element.customValue = null;
      }
      parcelMeasurement.forEach((e) => {
        if (this.item.clientJson.ShipDetails.shippingTypeId == 1) {

          if (
            element[e] == '' ||
            element[e] == '0' ||
            element[e] === undefined
          ) {
            packageError = true;
          }
        } else {
          if ((element[e] == '' || element[e] == '0') && e != 'customValue') {
            packageError = true;
          }
        }
      });
    });
    return { customValue, packageError };
  }
  isGenerateRequest: boolean = false;
  parcelCurrency: CurrencyModel = {
    symbol: '$',
    code: 'USD',
  };
  saveRequest(e: any, validate = true) {
    this.isGenerateRequest = true;
    this.apiRequestParams[e.i].loader = false;
    if (this.item.clientJson.ShipDetails.reason == '') {
      this.shipping_resaon = true;
    }
    if (this.item.clientJson.ShipDetails.Vat_TaxId == '') {
      this.Vat_TaxId_valid = true;
    }
    if (this.item.clientJson.ShipDetails?.Packages.customValue == '') {
    }
    const val = this.item.clientJson.ShipDetails.Packages;
    const { customValue, packageError } = this.parcelValidation(val);

    // save api
    this.errorMessage = '';
    this.message = '';
    this.validateForm(this.fromContact, true);
    this.validateForm(this.toContact, true);
    // this.requiredFiled.customValue = true;
    // console.log('gggg', this.fromContact, this.toContact);
    console.log(this.fromContact, this.toContact)
    try {
      this.item.clientJson.ShipDetails.federalIdentification =
        this.dutytaxesvalues.federalIdentification;
      this.item.clientJson.ShipDetails.estimatePackageValueCurrency =
        this.parcelCurrency.code;
      if (!this.fromContact.valid) {
        this.showCollection = true
      }
      if (!this.toContact.valid) {
        this.showDelivery = true
      }

      if (
        (this.fromContact.valid &&
          this.toContact.valid &&
          !customValue &&
          this.item.clientJson.ShipDetails.Vat_TaxId != '' &&
          this.item.clientJson.ShipDetails.reason != '' &&
          !packageError) || !validate
      ) {

        this.isGenerateRequest = false;
        this.apiRequestParams[e.i].loader = true;
        this.item.clientJson.ShipDetails.Shipper =
          this.fromContact.get('contactDetails').value;
        this.item.clientJson.ShipDetails.Recipient =
          this.toContact.get('contactDetails').value;
        this.item.clientJson.ShipDetails.estimatePackageValueCurrency =
          this.parcelCurrency.code;

        const req = { ...this.item.clientJson };
        if (
          req.ShipDetails.insuranceAmount == '' ||
          req.ShipDetails.insuranceAmount == null
        ) {
          req.ShipDetails.insuranceAmount = 0;
        }
        req.ShipDetails.insuranceAmount = null
        if (this.insureGoods) {
          req.ShipDetails.insuranceAmount = this.parcelInfo.declaredInsuranceValue;
        }

        req.ShipDetails.signature = this.signatureValue;
        req.ShipDetails.currency = this.selectedCurrency.code;
        req.ShipDetails.estimatePackageValue =
          this.estimatePackage.estimatePackageValue;
        req.ShipDetails.currency = this.selectedCurrency.code;
        req.ShipDetails.pickupTime =
          this.apiRequestParams[this.index].pickupTime;
        req.ShipDetails.federalIdentification = 'vat';
        req.ShipDetails.isBusiness = 'true';

        let actionRequest;
        if (this.item.clientJson.ShipDetails.systemType == 3) {
          req.ShipDetails.isSelected = 1;
          actionRequest = {
            action: 'SaveStoreChanges',
            storeId: this.item.storeId,
            msId: this.item.msId,
            clientJson: { ...req },
          };

        } else if (this.source == 'multishipment') {
          req.ShipDetails.isSelected = 1;
          actionRequest = {
            action: 'SaveMultipleShipmentsChanges',
            clientJson: { ...req },
            groupId: this.item.groupId,
            msId: this.item.msId,
            receiptVat: this.paymentJson.ReceiptDetails.vat,
            receiptName: this.paymentJson.ReceiptDetails.name,
            receiptAddres: this.paymentJson.ReceiptDetails.address,
            receiptSendToEmail: this.paymentJson.ReceiptDetails.sendToEmail,
          };
        } else {
          actionRequest = {
            action: 'SaveExcelChanges',
            excelGroupId: this.excelGroupId,
            msId: this.item.msId,
            clientJson: { ...req },
          };
        }
        return this.apiService
          .executeRequest(actionRequest)

      }
    } catch (e) {
      console.log(e);
    }
  }
  saveChanges() {
    this.saveRequest({ i: this.i }, false).subscribe((response: any) => {
      if (response.errors.code == 0) {
        const data = response.data[0][0];
        data.clientJson = JSON.parse(data.clientJson);
        try {
          data.rates = JSON.parse(data.rates);
        } catch (e) {
          // data.rates = []
        }
        //this.item = data; 
        this.apiRequestParams[this.i].loader = false
        if (response.data[1][0].instruction) {
          this.successMsg = response.data[1][0].instruction;
          this.cdref.detectChanges();
        }
        // this.shipping_resaon = false;
      } else {
        this.errorMessage = response.errors.msg;
      }
    })
    //this.setUpPickupEmmitterFnc({onlySave:true})
  }

  generateLabel(e: any) {
    //console.log('polpopo', e);
    this.saveRequest(e).subscribe((response: any) => {
      if (response.errors.code == 0) {
        const data = response.data[0][0];
        data.clientJson = JSON.parse(data.clientJson);
        try {
          data.rates = JSON.parse(data.rates);
        } catch (e) {
          // data.rates = []
        }
        //this.item = data;
        this.message = 'Save Successfully';
        this.sendRowParcelEmmitter.emit(e);
        this.shipping_resaon = false;
      } else {
        this.errorMessage = response.errors.msg;
      }
    });
    // end seve api
  }
  setFormValue(e) {
    if (e.destinationType == '1') {
      this.item.clientJson.ShipDetails.Shipper = e.contact.contactDetails;
    } else {
      this.item.clientJson.ShipDetails.Recipient = e.contact.contactDetails;
    }
    //this.uploadContact(e.contact, e.destinationType);
  }
  recieptMessage: string = '';
  recieptErrorMessage: string = '';
  saveExcelReciept() {
    this.recieptMessage = '';
    this.recieptErrorMessage = '';
    const { ReceiptDetails } = this.paymentJson as any;
    const req = {
      action: 'SaveExcelReceiptChanges',
      excelGroupId: this.item.excelGroupId,
      msIds: this.item.msId,
      vat: ReceiptDetails.vat,
      name: ReceiptDetails.name,
      address: ReceiptDetails.address,
      sendToEmail: ReceiptDetails.sendToEmail,
    };
    this.apiService.executeRequest(req).subscribe((response: any) => {
      if (response.errors.code == 0) {
        this.recieptMessage = response.data[0][0].instruction;
        //this.excelRowUpdated.emit();
      } else {
        this.recieptErrorMessage = response.errors.msg;
      }
    });
  }
  changeUnits(e) {
    this.item.clientJson.ShipDetails.unitOfMeasurement = e == '0' ? 'CM_KG' : 'IN_LB'
  }
  calculateDimensionWeight() {
    let dimensionWeight = 0;
    this.item.clientJson.ShipDetails?.Packages.forEach((e) => {
      if (
        this.item.clientJson.ShipDetails.unitOfMeasurement
          .toLowerCase()
          .search('kg') !== -1
      ) {
        const itemTotal =
          (Number(e.height) * Number(e.length) * Number(e.width)) / 5000;
        let dWeight = itemTotal * Number(e.quantity);
        dimensionWeight =
          dimensionWeight +
          this.functionsService.roundToHalf(Number(dWeight.toFixed(1)));
      }
      if (
        this.item.clientJson.ShipDetails.unitOfMeasurement
          .toLowerCase()
          .search('lb') !== -1
      ) {
        const itemTotal = Number(
          (Number(e.height) * Number(e.length) * Number(e.width)) / 138.4
        );
        let dWeight = itemTotal * Number(e.quantity);
        dimensionWeight =
          dimensionWeight +
          this.functionsService.roundToHalf(Number(dWeight.toFixed(1)));
      }
    });
    return dimensionWeight;
  }
  calculateActualtWeight() {
    let actualWeught = 0;
    this.item.clientJson.ShipDetails?.Packages.forEach((e) => {
      actualWeught = Number(e.quantity) * Number(e.weight);
    });
    return actualWeught;
  }
  calculateTotalBilling() {
    this.totalDimensionalWeightModel = this.calculateDimensionWeight();
    this.totalWeightModel = this.calculateActualtWeight();
    this.totalBillingWeight =
      this.totalDimensionalWeightModel > this.totalWeightModel
        ? this.totalDimensionalWeightModel
        : this.totalWeightModel;
  }
  setLoadedContactValue(val) {
    const result = this.countryList.find(
      ({ code }) =>
        code.toLowerCase() == val.contact.contactDetails.country.toLowerCase()
    );

    if (val.destinationType == 1) {
      console.log('fffff');
      this.fromContact.patchValue({
        contactDetails: {
          city: val.contact.contactDetails.city?.trim(),
          street: val.contact.contactDetails.street?.trim(),
          email: val.contact.contactDetails.email?.trim(),
          phone: val.contact.contactDetails.phone?.trim(),
          postalCode: val.contact.contactDetails.postalCode?.trim(),
          country: val.contact.contactDetails.country?.trim(),
          contactPerson: val.contact.contactDetails.contactPerson?.trim(),
          name: val.contact.contactDetails.name?.trim(),
          state: val.contact.contactDetails.state?.trim(),
          houseNumber: val.contact.contactDetails.houseNumber?.trim(),
          additionalInstructions:
            val.contact.contactDetails.additionalInstructions?.trim(),
          phonePrefix: val.contact.contactDetails.phonePrefix?.trim(),
          phonePrefix2: val.contact.contactDetails.phonePrefix2?.trim(),
        },
        nickname: val.contact.nickName,
      });
    } else {
      this.toContact.patchValue({
        contactDetails: {
          city: val.contact.contactDetails.city?.trim(),
          street: val.contact.contactDetails.street?.trim(),
          email: val.contact.contactDetails.email?.trim(),
          phone: val.contact.contactDetails.phone?.trim(),
          postalCode: val.contact.contactDetails.postalCode?.trim(),
          country: val.contact.contactDetails.country?.trim(),
          contactPerson: val.contact.contactDetails.contactPerson?.trim(),
          name: val.contact.contactDetails.name?.trim(),
          state: val.contact.contactDetails.state?.trim(),
          houseNumber: val.contact.contactDetails.houseNumber?.trim(),
          additionalInstructions:
            val.contact.contactDetails.additionalInstructions?.trim(),
          phonePrefix: val.contact.contactDetails.phonePrefix?.trim(),
          phonePrefix2: val.contact.contactDetails.phonePrefix2?.trim(),
        },
        nickname: val.contact.nickName,
      });
    }
  }
  isPermitted(name) {
    const t = this.permissions.some((e) => e.name == name);
    return t;
  }
  chooseShipmentType(shipmentType) {
    this.item.clientJson.ShipDetails.shippingTypeId = shipmentType;
    // if(shipmentType==2){
    //   this.item.clientJson.ShipDetails.Packages.forEach(element => {
    //     element.customValue =null;
    //   });
    // }
    // this.multiShipment[i].shippingTypeId = shippingTypeId;
  }
  ngOnDestroy(): void {
    this.unsubscribe$.next(null);
    this.unsubscribe$.complete();
    this.eventEmitterService.loadContactData.next({});
  }
  addtoShow(e) {
    console.log(e.target.checked);
    if (e.target.checked == false) {
      this.item.clientJson.ShipDetails.insuranceAmount = '';
    }
  }

  valid_input_value() {
    let costum_total = 0;
    this.item.clientJson.ShipDetails.Packages.forEach((element) => {
      costum_total = costum_total + element.customValue;
    });
    if (this.item.clientJson.ShipDetails.insuranceAmount > costum_total) {
      this.item.clientJson.ShipDetails.insuranceAmount = costum_total;
    }
  }
  openPrepaid() {
    this.eventEmitterService.onShowPrePaidPopup();
  }
  currencyInfo: any;
  currencyName: any;
  currencylogo: any;
  chooseParcelCurrency(val) {
    this.currencyInfo = val;
    const element = val.code;
    this.currencylogo = val.symbol;
    this.currencyName = val.code;
    console.log(val);
  }
  dutytaxesvalues = { federalIdentification: '', isIsso: false };
  vat_text = '';
  chooseVatType(val) {
    console.log(val);
    if (val == 'vat') {
      this.translate
        .get('common.pick_up.Vat Number')
        .subscribe((translatedString) => {
          this.dutytaxesvalues.federalIdentification = 'vat';
          this.vat_text = translatedString;
        });
    } else if (val == 'IOSS') {
      this.dutytaxesvalues.isIsso = true;
      this.dutytaxesvalues.federalIdentification = 'IOSS';
      this.translate
        .get('common.pick_up.IOSS Number')
        .subscribe((translatedString) => {
          this.vat_text = translatedString;
        });
      //this.callCourierTimeRequest.emit(true);
    }
    console.log(this.dutytaxesvalues);
  }
  refreshRow(e: any) {
    this.refereshRowEmit.emit(e)
  }
  @Output() quickOrderEmit = new EventEmitter();

  quickOrdercatch(item: any) {
    console.log('sfsdf')
    this.saveRequest(item).subscribe((response: any) => {
      if (response.errors.code == 0) {
        const data = response.data[0][0];
        console.log(data);
        data.clientJson = JSON.parse(data.clientJson);
        try {
          data.rates = JSON.parse(data.rates);
        } catch (e) {
          // data.rates = []
        }
        //this.item = data;
        this.message = 'Save Successfully';
        this.quickOrderEmit.emit(item);
        // this.shipping_resaon = false;
      } else {
        this.errorMessage = response.errors.msg;
      }
    })
  }
  ngOnChanges(changes: SimpleChanges) {
    //console.log(changes)
    if (changes.item) {
      // Handle updates to item here
      // console.log('singleorderDetail updated:', this.item.rates);
    }
  }
  public showCollection: boolean = false;
  public showDelivery: boolean = true;
  public showPackages: boolean = true;
  public showShipTerms: boolean = true;
  showCollectionDetail() {
    this.showCollection = !this.showCollection;

  }
  showShippingTerms() {
    this.showShipTerms = !this.showShipTerms;
  }
  showDeliveryDetail() {
    this.showDelivery = !this.showDelivery
  }
  showPackagesDetail() {
    this.showPackages = !this.showPackages;
  }

  selectLanguage(lng) {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('__lang', lng);
      const brands = JSON.parse(localStorage.getItem('brand_info'));
      if (lng == 'en') {
        localStorage.setItem('brand', brands[0].enName);
      } else {
        localStorage.setItem('brand', brands[0].hebName);
      }
      this.translateEmitterService.chooseLanguage(lng);
      document.documentElement.lang = lng;
      this.eventEmitterService.onLanguageBrand();
    }
  }
  changeStatus(item) {
    console.log('item store', item);
    item.statusReq = true
    item.errorMessage = ''
    item.successMessage = ''

    this.apiService.executeupdateOrderStatus({
      clientJson: {
        msId: item.msId,
        orderId: item.showId,
        storeId: item.storeId,
        orderStatus: item.storeOrderStatus,
        // store : this.store
      }
    }).subscribe({
      next: (data: any) => {
        item.statusReq = false
        if (data.errors.code === 0) {
          item.successMessage = data.data[0][0].instruction;
        } else {
          console.log(data)
          item.errorMessage = data.errors.msg;

        }

      },
      error: (error: any) => {
        item.statusReq = false

      }
    });
  }
  updateTrucking(item: any) {

    this.apiService.UpdateStoreTrackingNumber({
      clientJson: {
        msId: item.msId,
        orderId: item.showId,
        storeId: item.storeId,
        orderStatus: item.storeOrderStatus,
        // store : this.store
      }
    }).subscribe({
      next: (data: any) => {
        item.statusReq = false
        if (data.errors.code === 0) {
          item.successMessage = data.data[0][0].instruction;
        } else {
          console.log(data)
          item.errorMessage = data.errors.msg;

        }

      },
      error: (error: any) => {
        item.statusReq = false
      }
    });
  }
  commentMsg: string = '';
  commentErrMsg: string = '';
  submitComment: boolean = false;
  comment: string = '';
  addComment() {
    this.submitComment = true
    this.commentMsg = ''
    this.commentErrMsg = ''
    if (this.item.comment != '') {
      const actionRequest = {
        action: 'updateStoreOrderComment',
        msId: this.item.msId,
        storeId: this.item.storeId,
        comment: this.item.comment
      }
      this.apiService
        .executeRequest(actionRequest)
        .subscribe((response: ApiResponse) => {
          this.submitComment = false
          if (response.errors.code == 0) {
            this.commentMsg = response.data[0][0].instruction
          } else {
            this.commentErrMsg = response.errors.msg
          }

          setTimeout(() => {
            this.commentMsg = ''
            this.commentErrMsg = '';
            console.log(this.commentMsg)
            this.cdref.detectChanges()

          }, 3000)
          this.cdref.detectChanges()

        })
    }
  }
  signatureValue: any = 'None';
  showSignatureField: boolean = false;
  signatureList = [

    { value: 'None', name: 'Signature is not required, at recipient address' },
    { value: 'Adult', name: 'Adult signature required, at recipient address' },
    { value: 'Required', name: 'signature required, at recipient address' },
  ];
  signatureCheck(e) {
    this.showSignatureField = e.target.checked;
  }
  insureGoods: boolean = false
  public totalDeclaredValueModel: boolean = null;
  courierType: any = '';
  parcelInfo: any = {}
  updateNumber(y) {
    if (y != null) {
      this.totalDeclaredValueModel = y;
    }
  }
  public totalCustomPriceEstimation: any = 0;

  validateNumber(model) {
    if (!isNaN(model) && model != '' && model !== null) {
      // this.parcelInfo.declaredInsuranceValue = Math.abs(Number(model));
    }
    if (model > this.totalCustomPriceEstimation) {
      // this.parcelInfo.declaredInsuranceValue = this.totalCustomPriceEstimation;
    }
    // this.totalDeclaredValueModel = this.totalDeclaredValueModel1;
  }
  updateInsuranseGoodSecure(e) {
    this.insureGoods = e;
  }
  mergeReq: boolean = false;
  mergeParcelEmitter() {
    const req = {
      action: 'SumParcels',
      clientJson: this.item.clientJson
    }
    const packages = this.item.clientJson.ShipDetails.Packages[0];
   
    const allPackage = this.item.clientJson.ShipDetails.Packages;
    // packages.height = allPackage.reduce((sum, item) => Number(sum) + Number(item.height), 0)
    // packages.width = allPackage.reduce((sum, item) => Number(sum) + Number(item.width), 0)
    // packages.length = allPackage.reduce((sum, item) => Number(sum) + Number(item.length), 0)
    packages.height = '';
    packages.width = '';
    packages.length = '';
    packages.customValue = allPackage.reduce((sum, item) => Number(sum) + Number(item.customValue), 0)
    packages.quantity = allPackage.reduce((sum, item) => Number(sum) + Number(item.quantity), 0)
   
    packages.weight = allPackage.reduce((sum, item) => Number(sum) + Number(item.weight), 0)
    packages.description = allPackage.map(item => item.description)               // Extract description from each object.
    .filter(desc => desc && desc.trim() !== '')  // Filter out empty strings.
    .join(' ')
    this.item.clientJson.ShipDetails.Packages = [packages]
    //this.mergeReq = true
    // this.apiService.executeRequest(req).subscribe((e: ApiResponse) => {
    //   console.log(e)
    //   this.mergeReq = false
    //   if (e.errors.code === 0) {
    //     const data = JSON.parse(e.data[0][0].updatedClientJson);
    //     data.ShipDetails.Packages = JSON.parse(data.ShipDetails.Packages);
    //     this.item.clientJson = data
    //     console.log(this.item, data.ShipDetails.Packages)
    //   }

    // })
  }
}

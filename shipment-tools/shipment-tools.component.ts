import { ClientJson } from './../../../models/PickUpJson.model';

import { environment } from './../../../../environments/environment';
import {
  Component,
  HostListener,
  Input,
  PLATFORM_ID,
  OnInit,
  ViewChild,
  ElementRef,
  SimpleChanges,
  Output,
  EventEmitter,
  Inject,
} from '@angular/core';
import { ApiService } from 'src/app/services/api.service';
import { isPlatformBrowser } from '@angular/common';
import { concatMap, takeUntil } from 'rxjs/operators';
import { EventEmitterService } from 'src/app/services/event-emitter.service';
import { Subject, forkJoin, from } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { LocalizeRouterService } from '@gilsdav/ngx-translate-router';
import { Router } from '@angular/router';
import { CurrencyModel } from 'src/app/models/brand.model';
import { TranslateService } from '@ngx-translate/core';
import * as fs from 'file-saver';
import { Workbook } from 'exceljs';
import { FunctionsService } from 'src/app/services/functions.service';

interface DetectXLSXType {
  error: string;
  allow: boolean;
}

interface List {
  msId: string;
  checked: boolean;
  weight: number;
  status: string;
  excelGroupId: string;
  from: string;
  to: string;
}
@Component({
  selector: 'app-shipment-tools',
  templateUrl: './shipment-tools.component.html',
  styleUrls: ['./shipment-tools.component.scss'],
})
export class ShipmentToolsComponent implements OnInit {
  @Output() newItemEvent = new EventEmitter<string>();
  @Input() loggedIn: any;
  assetUrl = environment.assetsUrl;
  openInfoSection: boolean = false;
  isRecalculate: boolean = false;
  isSendParcel: boolean = false;
  showInvoiceTransmitApi: boolean = false;
  sendingParcel: boolean = false;
  isEdit: boolean = false;
  hide_completed: string = 'all';
  editedExcelRowId: any = null;
  isExcelRowEdit: any[] = [];
  pickupRow!: any;
  showPopUp: boolean = false;
  showPopUp2: boolean = false;
  showPopUpDisplay: boolean = false;
  invoice_type: string = 'use_my_invoice';
  public activeSendingType: string = 'file';
  parcelDetail: any[] = [];
  excelGroupId!: number;
  public showCancelPopupState: boolean = false;
  public cacheItemToDelete!: any;
  public messagePopupState: boolean = false;
  isGenerateLabel: boolean = false;
  showFbError: boolean = false;
  isSendMyParcel: boolean = false;
  date!: { year: number; month: number };
  public todayString!: any;
  public dateSelected: boolean = false;
  public collectionDropDownOpened: boolean = false;
  public calendarCellsListenerAssigned: boolean = false;
  public rowtotal: number = 0;
  public allTotal: number = 0;
  isCalculated: boolean = false;
  popoverTitle: string = 'You are about to cancel this shippment';
  popoverMessage: string = 'Are you sure you want to continue?';
  confirmClicked: boolean = false;
  cancelClicked: boolean = false;
  calculateCallStarted: boolean = false;
  stopInterval!: any;
  loadedFileId!: any;
  isCalculating: boolean = false;
  public itemToDeleteIndex: any = 0;
  apiRequestParams1: any = [];
  selectedIds: any = [];
  public selectedCurrency!: any;
  pickUpDateSelected!: any;
  private unsubscribe$: Subject<any> = new Subject<any>();
  public formDataXlx!: FormData;
  public excelFileName: string = '';
  private allowedTypes: Array<string> = ['xlsx', 'xls', 'csv'];
  public sendExcelData: any = [];
  apiRequestParams: any[] = [];
  public historyExcelData: string[] = [];
  pickUpTimeSelected: string = '';
  hideShow: any = { show: true };
  isActiveExcel: boolean = true
  model: any;
  model1: any;

  weights: any = [
    {
      totalDimensionalWeightModel: 0,
      totalWeightModel: 0,
    },
  ];
  public manufacturedCountries: string[] = [];
  @ViewChild('filesUpload', { read: ElementRef }) filesUpload: ElementRef;
  messagePopupValue: string = '';
  showCancelLoader!: boolean;
  loading!: boolean;
  receiptPaymentId!: any;
  receiptPasstoken!: any;
  showReceiptPopup!: boolean;
  public courierUniqueList: any;

  invoicePickUpID!: any;
  showInvoice: boolean = false;
  setPickupRequest: any = [];
  json_data = [
    {
      name: 'Raja',
      age: 20,
    },
    {
      name: 'Mano',
      age: 40,
    },
    {
      name: 'Tom',
      age: 40,
    },
    {
      name: 'Devi',
      age: 40,
    },
    {
      name: 'Mango',
      age: 40,
    },
  ];
  constructor(
    private apiService: ApiService,
    private eventEmitterService: EventEmitterService,
    @Inject(PLATFORM_ID) private platformId: any,
    private toaster: ToastrService,
    private localize: LocalizeRouterService,
    public router: Router,
    public translates: TranslateService,
    private functionsService: FunctionsService
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.courierUniqueList =
        JSON.parse(localStorage.getItem('courierUniqueList')) || [];
    }
    eventEmitterService.subsSelectedCurrency =
      eventEmitterService.invokeSelectedCurrency
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((currencyobject: string) => {
          this.selectedCurrency = currencyobject;
        });
    this.eventEmitterService.selectedCurrency.subscribe((e: CurrencyModel) => {
      if (e.code != undefined && e.currencyId != undefined) {
        this.selectedCurrency = e;
        this.calculateTotalAmounts();
      }
    });
    eventEmitterService.subsCloseInvoiceVar =
      eventEmitterService.invokeCloseInvoice.subscribe(() => {
        this.showInvoice = false;
        this.isDefaultCommercialInvoice = false;
      });
    eventEmitterService.subsCountryEnumsVar =
      eventEmitterService.invokeCountryEnums
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((response) => {
          if (response.errors.code === 0) {
            this.manufacturedCountries = response.data[0];
          } else {
            eventEmitterService.onErrorEmit(response.errrors.msg);
          }
        });
  }
  confirmPopupPosition: string = 'left';
  countryList: any = [];
  async ngOnInit() {
    this.assignTodayString();
    this.loadUserExcel();
    this.confirmBoxText();
    this.translates.onLangChange.subscribe((e) => {
      if (this.translates.currentLang == 'en') {
        this.confirmPopupPosition = 'left';
      } else {
        this.confirmPopupPosition = 'right';
      }
    });
    this.countryList = await this.functionsService.manageLoadJson(
      `/assets/country-phone-prefixes.json`,
      'country_phone_prifixes_json'
    );
    this.translates
      .get('home.ord.Confirm')
      .subscribe((translatedString) => {
        this.conitnueCancelBtnText = translatedString;
      });
    this.translates.get('home.ord.Cancel').subscribe((translatedString) => {
      this.cancelCancelShipmentBtnText = translatedString;
    });
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        window.scroll(0, 0);
      }, 100)
    }

  }
  conitnueCancelBtnText: string = '';
  cancelCancelShipmentBtnText: string = '';
  // Uploading via Drag & Drop
  filesDropped(file: File): void {
    const { error } = this.detectingXLSXFileType(file.name);
    if (error) {
      alert(error);
      return;
    }
    this.excelFileName = file.name;
    this.formDataXlx = new FormData();
    this.formDataXlx.append('MultipleParcels', file);
  }

  detectingXLSXFileType(fileName: string): DetectXLSXType {
    if (this.allowedTypes.indexOf(fileName.split('.').pop()) === -1) {
      return {
        allow: false,
        error: 'Please upload only XlsX file',
      };
    }
    return {
      error: '',
      allow: true,
    };
  }
  // Trigger the input file uploading click event
  uploadFilesEvent() {
    this.filesUpload.nativeElement.click();
    this.doesExcelFileLoaded = false;
  }
  uploadXlx(evt: any) {
    const file = evt.target.files[0];
    const { error } = this.detectingXLSXFileType(file.name);
    if (error) {
      alert(error);
      return;
    }
    this.formDataXlx = new FormData();
    this.formDataXlx.append('MultipleParcels', file);
    this.excelFileName = file.name;
  }
  // Reset already uploaded Xlx
  resetXlxUploadedFiles() {
    this.formDataXlx = null;
    this.excelFileName = null;
  }
  assignTodayString() {
    const MyDate = new Date();
    this.todayString =
      MyDate.getFullYear() +
      '-' +
      ('0' + (MyDate.getMonth() + 1)).slice(-2) +
      '-' +
      ('0' + MyDate.getDate()).slice(-2);
  }
  doesExcelFileLoaded: boolean = false;
  isloadingDone: boolean = true;
  sendMyParcel() {
    this.isExcelRowEdit = [];
    try {
      this.isloadingDone = false;
      // this.formDataXlx.append("MultipleParcels", "MultipleParcels");
      console.log(this.formDataXlx);
      this.apiService
        .excecuteUploadExcel(this.formDataXlx)
        .subscribe((res: any) => {
          if (res.errors.msg) {
            throw Error(res.errors.msg);
          }
          this.doesExcelFileLoaded = true;
          this.setExcelData(res.data[0], false);
          this.excelGroupId = this.sendExcelData[0].excelGroupId;

          this.loadUserExcel();
        });
    } catch (error) {
      alert(error.message);
    }
  }
  selectAllExcelRow($event) {
    try {
      this.sendExcelData.forEach((element: any) => {
        console.log('pp----');
        this.selectedValue({ event: $event, id: element.msId });
      });
    } catch (e) {
      console.log(e);
    }
  }
  selectedValue(value) {
    this.checkSelected(value.event, value.id);
    this.calculateTotalAmounts();
  }

  checkSelected(val: any, id: string) {
    this.rowtotal = 0;
    // console.log(id, this.apiRequestParams);
    const ischacked = val.target.checked;
    const index = this.sendExcelData.findIndex((el: List) => el.msId === id);
    if (index > -1) {
      this.sendExcelData[index]['checked'] = ischacked;
    }
    console.log(index, this.sendExcelData);

    if (this.sendExcelData[index].checked) {
      this.manageSelectedIds(this.sendExcelData[index].msId);
    } else {
      let ind = this.selectedIds.findIndex(
        (el) => el === this.sendExcelData[index].msId
      );
      this.selectedIds.splice(ind, 1);
    }
    if (ischacked && (this.isCalculated || this.isRecalculate)) {
      // console.log(this.sendExcelData, index);
      const rates = this.sendExcelData[index].rates
        ? this.sendExcelData[index].rates.data
        : [];
      // console.log(rates);
      let choosenService = this.getMinimumRate(rates);

      this.setService(
        choosenService.courierId,
        index,
        this.sendExcelData[index].msId
      );
    } else {
      const d = this.parcelDetail.findIndex((el: List) => el.msId === id);
      if (this.parcelDetail[d]) {
        this.parcelDetail.splice(d, 1);
      }
    }

    this.apiRequestParams.forEach((e) => {
      if (e.msId == id) {
        e.isChecked = ischacked;
      }
    });
  }
  getMinimumRate(rates) {
    // console.log('rate dd',rates );
    if (typeof (rates) == "string") {
      return rates = [];
    } else {
      rates?.sort((a, b) => parseFloat(a.price_USD) - parseFloat(b.price_USD)) ||
        [];
      return rates[0] ? rates[0] : {};
    }



  }
  calculation() {
    const allSelectedIds = this.selectedIds.toString();
    if (allSelectedIds != '') {
      // console.log(this.apiRequestParams);
      const o = [];
      this.apiRequestParams.forEach((e) => {
        if (e.isChecked) {
          o.push({
            msId: e.msId,
            courierId: e.courierIds.join(','),
            pickupDate: e.pickupDate,
            pickupTime: e.pickupTime,
          });
        }
      });
      const fileData = {
        excelGroupId: this.sendExcelData[0].excelGroupId,
        msIds: o,
      };
      this.calcultionApi(fileData);
    } else {
      alert('Please choose atleast one row');
    }
  }
  trackByFn(index: number, item: any): any {
    return item.msId; // Use unique property like 'id' to track the item
  }

  calcultionApi(fileData, isReferesh: boolean = false) {
    this.isCalculating = true;
    this.isCalculated = true;
    this.calculateCallStarted = true;
    fileData.isEstimation = true

    this.apiService.excecuteCompareRatesExcel(fileData).subscribe(
      (response: any) => {
        console.log(response.data[0], isReferesh);
        this.refereshRowEmit(response.data[0], false, isReferesh);
        this.calculateRate();
        //this.coupunObj.coupun = ''
        if (this.isRecalculate) {
          this.isSendParcel = true;
        }
        this.calculateCallStarted = false;
        const objDiv = document.getElementById('content_body_model');
        objDiv.scrollTop = objDiv.scrollHeight;

      },
      (error) => {
        this.calculateCallStarted = false;
      }
    );
  }
  manageSelectedIds(id) {
    if (!this.selectedIds.includes(id)) {
      this.selectedIds.push(id);
    }
  }
  calculateRate() {
    this.selectedIds = [];
    this.sendExcelData.forEach((element, i) => {
      console.log('00000', this.sendExcelData[i]['checked'])
      if (this.sendExcelData[i]['isSelected'] == 1) {
        this.manageSelectedIds(this.sendExcelData[i].msId);
        //this.sendExcelData[i]['checked'] = true;
      } else {
        //this.sendExcelData[i]['checked'] = false;
      }
      // console.log('jjkjk',this.sendExcelData[i].rates);
      // console.log("mshhh",element);
      try {
        element.clientJson =
          element.clientJson && typeof element.clientJson == 'string'
            ? JSON.parse(element.clientJson)
            : element.clientJson;
        // console.log(element.clientJson);
      } catch (e) { }
      try {
        const rates =
          this.sendExcelData[i].rates &&
            typeof this.sendExcelData[i].rates == 'string'
            ? JSON.parse(this.sendExcelData[i].rates)
            : null;
        if (rates) {
          // console.log('dfg',rates);
          const choosenService = this.getMinimumRate(rates.data);
          //console.log('sd',element,element.clientJson, element.msId,element.clientJson?.ShipDetails?.courierId)
          if (element.courierId == null && element.clientJson?.ShipDetails?.courierId != 0) {
            element.courierId = element.clientJson?.ShipDetails?.courierId
          }
          //console.log('sd',element.courierId)
          if (!element.tempChoosenService) {
            if (element.courierId == null) {
              this.sendExcelData[i]['choosenService'] = choosenService.courierId;
            } else {
              this.sendExcelData[i]['choosenService'] = element.courierId;
            }
          }
          // console.log(this.sendExcelData[i])
          if (this.sendExcelData[i]['isSelected'] == 1) {
            this.setService(choosenService.courierId, i, element.msId);
          }
          element.rates = JSON.parse(element.rates);
        }
      } catch (e) {
        this.calculateCallStarted = false;
        console.log(e, i, this.sendExcelData[i].msId);

        //alert('Incorrect Json');
      }


    });
  }
  getExcelShipStatus() {
    this.calculateCallStarted = true;
    const allSelectedIds = this.selectedIds.toString();
    const shipStatus = {
      action: 'GetExcelShipStatus',
      excelGroupId: this.sendExcelData[0].excelGroupId,
      msIds: allSelectedIds,
    };

    this.apiService.executeRequest(shipStatus).subscribe((response: any) => {
      const ExcelShipData = response.data[0];
      const result: [] = ExcelShipData.filter(
        (x) => x.status == 'Calculated' || x.status == 'Pickup Successfully'
      );
      if (result.length == this.selectedIds.length) {
        this.calculateCallStarted = false;
        this.stopInterval.unsubscribe();
      }
    });
  }
  loadingExcel: boolean = false
  loadUserExcel() {
    const shipStatus = {
      action: 'UserExcels',
      isActive: this.isActiveExcel
    };
    this.loadingExcel = true

    this.apiService.executeRequest(shipStatus).subscribe((response: any) => {
      const ExcelShipData = response.data[0].map((e) => {
        this.loadingExcel = false
        e.iTime = e.iTime.split('T')[0];
        return e;
      });
      this.historyExcelData = ExcelShipData;
    });
  }
  loadHistoryData(id) {
    this.isRecalculate = true;
    this.isCalculated = false;
    this.sendingParcel = false;
    this.isSendParcel = false;
    this.isloadingDone = false;
    this.excelGroupId = id.excelGroupId;
    this.selectedIds = [];
    this.parcelDetail = [];
    this.loadExcelData(id.excelGroupId);
  }
  allExcelData: any = [];
  loadExcelData(id) {
    const shipStatus = {
      action: 'LoadExcelHistory',
      excelGroupId: id,
    };
    this.loadedFileId = id;
    this.isExcelRowEdit = [];
    this.apiService.executeRequest(shipStatus).subscribe((response: any) => {
      this.isSendParcel = true;
      const link = this.localize.translateRoute('/multipleExcel');
      if (isPlatformBrowser(this.platformId)) {
        const user =
          localStorage.getItem('userInfo') != null &&
            localStorage.getItem('userInfo') != ''
            ? JSON.parse(localStorage.getItem('userInfo'))
            : {};
        this.link =
          window.location.origin +
          link +
          '?bi=35453&ui=' +
          user.userId +
          '&ei=' +
          id;
      }
      this.allExcelData = response.data[0];
      // console.log('djkj', this.allExcelData);
      this.setExcelData(response.data[0], true, true);
    });
  }
  getCourierInfoById(id) {
    if (isPlatformBrowser(this.platformId)) {
      const courierList = JSON.parse(localStorage.getItem('courierUniqueList'));
      const courier = courierList.filter((r) => {
        return r.courierId == id;
      });
      return courier[0]?.logo;
    }
  }
  coupunObj: any = { coupon: '', showCoupon: true };
  excelRequest = [];
  calculateRowAllEmmitter(e: any) {
    if (this.coupunObj.coupun != '') {
      console.log(
        this.sendExcelData[e].clientJson.ShipDetails.coupun,
        this.coupunObj
      );
      this.calculateRowAllEmit({ i: e }, 'rates');
    } else {
      this.calculateRowAll(e);
    }
  }
  calculateRowEmmitter(e: any, i) {
    this.calculateRow(e, i);
  }
  labelReqValidation(data) {
    let r = false;
    if (
      data.city != '' &&
      data.postalCode != '' &&
      data.phone != '' &&
      data.street != ''
    ) {
      r = true;
    }
    return r;
  }
  sendRowParcelEmmitter(e: any, item) {
    console.log(e, item);
    const shipper = this.labelReqValidation(
      e.item.clientJson.ShipDetails.Shipper
    );
    const Recipient = this.labelReqValidation(
      e.item.clientJson.ShipDetails.Recipient
    );
    if (shipper && Recipient && item.clientJson.ShipDetails.reason != '') {
      if (this.coupunObj.coupun != '') {
        e.newItem = item;
        this.calculateRowAllEmit(e, 'label');
      } else {
        this.sendRowParcel(e.item.choosenService, e.i, item);
      }
    } else {
      this.apiRequestParams[e.i].generateLabelError = true;
    }
  }
  setUpPickupEmmitter(e: any, item) {
    // console.log(e);
    item.pickupType = e.pickUpType;
    // console.log(this.sendExcelData[e.i]);
    this.sendExcelData[e.i].pickupType = e.pickUpType;
    this.setUpPickup(e.item, e.i, item);
  }
  chooseServiceFromChildComponent(e: any) {
    console.log(e);
    console.log(this.sendExcelData[e.i], this.allExcelData[e.i]);
    try {
      // this.allExcelData[e.i].clientJson = JSON.parse(this.allExcelData[e.i].clientJson);
      this.allExcelData[e.i].tempChoosenService = e.courierId
      this.allExcelData[e.i].choosenService = e.courierId
    } catch (e) {
      //data.rates = null
    }
    this.chooseService(e.courierId, e.i, e.item, e.event);
    this.calculateTotalAmounts();
  }
  chooseService(courierId, i, item, e) {
    if (e.target.checked) {
      this.parcelDetail.push({
        msId: item.msId,
        courierId: courierId,
      });
      if (!this.apiRequestParams[i].courierIds.includes(courierId)) {
        this.apiRequestParams[i].courierIds.push(courierId);
      }
    } else {
      const index = this.parcelDetail.findIndex((e) => {
        return (e.msId = item.msId);
      });
      if (index > -1) {
        this.parcelDetail.splice(index, 1);
      }
      const index1 = this.apiRequestParams[i].courierIds.findIndex((e) => {
        return e == courierId;
      });
      console.log(index1);
      if (index1 > -1) {
        this.apiRequestParams[i].courierIds.splice(index1, 1);
      }
    }
    let courierIds = [];
    this.parcelDetail.forEach((e) => {
      courierIds.push(e.courierId);
    });
    //this.apiRequestParams[i].courierIds = courierIds;
    this.apiRequestParams[i].msId = item.msId;
  }

  setService(courierId, i, item) { }
  sendingBulkPickup: boolean = false;
  setBulkPickUp() {
    const t = this.parcelDetail.map(function (value) {
      return value.msId;
    });
    console.log(t);
    console.log(this.apiRequestParams);
    const o = [];
    this.apiRequestParams.forEach((e) => {
      let date = `${e.datepicker.year}-${e.datepicker.month}-${e.datepicker.day}`;

      o.push({
        msId: e.msId,
        pickupDate: date,
        pickupTime: e.pickupTime,
        currency: this.selectedCurrency.code,
      });
    });
    console.log(this.parcelDetail, t);
    if (o.length > 0 && !this.sendingBulkPickup) {
      this.sendingBulkPickup = true;
      const shipStatus = {
        // action: 'excecuteStartAutoShipping',
        excelGroupId: this.excelGroupId,
        msIds: o,
      };

      this.autoShipApi(shipStatus);
    }
  }
  globalApiCallLoading: boolean = false;
  autoShipApi(shipStatus) {
    this.apiService.excecuteStartAutoPickup(shipStatus).subscribe(
      (response: any) => {
        this.sendingBulkPickup = false;
        this.calculateCallStarted = false;
        this.globalApiCallLoading = false;
        this.calculateRate();
        this.refereshRowEmit(response.data[0], false, true);
      },
      (error) => {
        this.sendingParcel = false;
      }
    );
  }
  sendParcelDetails() {
    const o = [];
    this.apiRequestParams.forEach((e) => {
      if (e.isChecked) {
        let date = `${e.datepicker.year}-${e.datepicker.month}-${e.datepicker.day}`;
        o.push({
          msId: e.msId,
          courierId: e.courierIds.join(','),
          pickupDate: date,
          pickupTime: e.pickupTime,
          currency: this.selectedCurrency.code,
        });
      }
    });
    if (o.length > 0 && !this.isGenerateLabel) {
      this.isGenerateLabel = true;
      const shipStatus = {
        // action: 'excecuteStartAutoShipping',
        excelGroupId: this.excelGroupId,
        msIds: o,
      };
      this.startAutoShipApiRequest(shipStatus);
    }
  }
  startAutoShipApiRequest(shipStatus) {
    //console.log('ppppppp====ppp', shipStatus);
    this.apiService.excecuteStartAutoShipping(shipStatus).subscribe(
      (response: any) => {
        this.isSendParcel = true;
        this.isGenerateLabel = false;
        this.genratelableCallStarted = false;
        this.globalApiCallLoading = false;

        // this.setExcelData(response.data[0], false, true);
        if (response.errors.code === 0) {
          this.refereshRowEmit(response.data[0], true, true);
        }
        this.apiRequestParams.forEach((element) => {
          element.loader = false;
        });
      },
      (error) => {
        this.sendingParcel = false;
      }
    );
  }
  showCancelPopup(id, e) {
    const shipStatus = {
      action: 'ExcelSetRecordActiveMode',
      isActive: 0,
      excelGroupId: this.excelGroupId,
      msId: id
    };

    this.apiService.executeRequest(shipStatus).subscribe(
      (res: any) => {
        if (res.errors.code != 0) {
          alert(res.errors.msg);
        } else {
          this.loadHistoryData({ excelGroupId: this.excelGroupId });
        }
      },
      (error) => {
        this.sendingParcel = false; //
      }
    );
  }
  updateExcel() { }
  validateParcelId(msId) {
    return this.parcelDetail.some(function (el) {
      return el.msId === msId;
    });
  }

  /*Option*/
  showCancelOrderPopup(item, index, e) {
    this.showCancelPopupState = true;
    this.cacheItemToDelete = item;
    this.itemToDeleteIndex = index;
    this.cancelShipment();
  }
  courier_logos(item) {
    if (this.courierUniqueList != null) {
      const choosenService = this.courierUniqueList.filter((res) => {
        return res.courierId == item;
      });
      if (choosenService[0] != undefined) {
        if (choosenService[0].logo.toLowerCase() == 'dhl.png') {
          return 'ship.png';
        }
        return choosenService[0].logo;
      }
    }
  }
  courierId = { courierId: '' };
  couriername: string = '';

  // showInvoiceFunc(row, pickUpId) {
  showInvoiceFunc(pickUpId) {
    // this.invoicePickUpID = pickUpId;
    // this.courierId.courierId = row.courierId;
    this.invoicePickUpID = pickUpId;
    this.isDefaultCommercialInvoice = false
    // this.couriername = this.courier_logos(row.courierId);
    setTimeout(
      () => {
        this.showInvoice = true;
      },
      250,
      this
    );
  }

  cancelShipment() {
    this.messagePopupValue = '';
    this.showCancelLoader = true;
    this.loading = true;
    const requestObject = {
      clientJson: {
        courierId: this.cacheItemToDelete.choosenService,
        pickupId: this.cacheItemToDelete.pickupId,
        pickupAuthorization: this.cacheItemToDelete.pickupAuthorization,
      },
    };
    this.apiService
      .executeCancelPickUp(requestObject)
      .subscribe((response: any) => {
        this.showCancelPopupState = false;
        setTimeout(
          () => {
            this.showCancelLoader = false;
            this.loading = false;
            if (response.errors.code === 0) {
              this.loadExcelData(this.excelGroupId);
              this.messagePopupValue = response.data[0][0].instruction;
              this.toaster.success(response.data[0][0].instruction, 'Success');
            } else {
              this.messagePopupValue = response.errors.msg;
              this.messagePopupState = true;
              this.toaster.error(this.messagePopupValue, 'Error');
            }
          },
          250,
          this
        );
      });
  }
  printReceiptFunc(row) {
    this.receiptPaymentId = null;
    if (row.pickupId != null) {
      this.receiptPaymentId = row.pickupId;
      this.receiptPasstoken = row.pickupAuthorization;
      setTimeout(
        () => {
          this.showReceiptPopup = true;
          this.eventEmitterService.onPrintReceipt();
        },
        250,
        this
      );
    }
  }
  sendAgain(pickUpId) {
    const queryParams = {
      pickupId: pickUpId,
    };

    const translatedPath: any = this.localize.translateRoute(
      '/shipping-details/pickup'
    );
    this.router.navigate([translatedPath], {
      queryParams,
    });
  }
  sendCourier(item, orderId) {
    if (this.courierUniqueList != null) {
      const choosenService = this.courierUniqueList.filter((res) => {
        return res.courierId == item;
      });
      if (choosenService[0] != undefined) {
        const link = `${choosenService[0].trackingURL}${orderId}`;
        if (isPlatformBrowser(this.platformId)) {
          window.open(link);
        }
      }
    }
  }
  /**Option */
  async reloadExcel(i, msId) {
    console.log('gggggggg');
    this.isExcelRowEdit[i] = false;
    this.editedExcelRowId = msId;
    setTimeout(() => {
      this.editedExcelRowId = null;
    }, 3000);
  }
  async hideExcelEdit(i) {
    this.isExcelRowEdit[i] = false;
  }
  sendRowParcel(courierId, index, item) {
    this.parcelDetail = [];
    this.excelGroupId = item.excelGroupId;
    const date = `${this.apiRequestParams[index].datepicker.year}-${this.apiRequestParams[index].datepicker.month}-${this.apiRequestParams[index].datepicker.day}`;

    this.parcelDetail.push({
      msId: item.msId,
      courierId: item.choosenService,
      pickupDate: date,
      pickupTime: this.apiRequestParams[index].pickupTime,
    });
    console.log(this.apiRequestParams, index);
    console.log(this.apiRequestParams[0], this.apiRequestParams[index]);
    this.apiRequestParams[index].loader = true;
    const o = [];
    o.push({
      msId: this.apiRequestParams[index].msId,
      courierId: item.choosenService,
      pickupDate: date,
      pickupTime: this.apiRequestParams[index].pickupTime
        ? this.apiRequestParams[index].pickupTime
        : this.apiRequestParams[index].choosenTimeIndex,
      currency: this.selectedCurrency.code,
    });
    const shipStatus = {
      // action: 'excecuteStartAutoShipping',
      excelGroupId: this.excelGroupId,
      msIds: o,
    };
    // this.sendExcelData.forEach((element, i) => {
    //   console.log('jjkjk//',element[i].rates);
    // });

    //  console.log('kfjf',item.choosenService,)

    this.startAutoShipApiRequest(shipStatus);
  }
  setUpPickup(courierId, index, item) {
    this.parcelDetail = [];
    this.excelGroupId = item.excelGroupId;
    const date = `${this.apiRequestParams[index].datepicker.year}-${this.apiRequestParams[index].datepicker.month}-${this.apiRequestParams[index].datepicker.day}`;
    this.parcelDetail.push({
      msId: item.msId,
      courierId: item.choosenService,
      pickupDate: date,
      pickupTime: this.apiRequestParams[index].pickupTime,
      currency: this.selectedCurrency.code,
      pickupType: item.pickupType,
    });
    this.apiRequestParams[index].loader = true;
    if (this.parcelDetail.length > 0 && !this.sendingParcel) {
      const shipStatus = {
        // action: 'excecuteStartAutoShipping',
        excelGroupId: this.excelGroupId,
        msIds: this.parcelDetail,
        currency: this.selectedCurrency.code,
      };

      this.apiService.excecuteStartAutoPickup(shipStatus).subscribe(
        (response: any) => {
          this.apiRequestParams[index].loader = false;
          this.isSendParcel = true;
          // this.setExcelData(response.data[0], false, true);
          this.refereshRowEmit(response.data[0], false, true);
        },
        (error) => {
          this.sendingParcel = false;
        }
      );
    }
  }
  getTommorowDate() {
    var tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return `${tomorrow.getFullYear()}-${tomorrow.getMonth() + 1
      }-${tomorrow.getDate()}`;
  }
  getFormattedDate(date) {
    var tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate());
    return `${tomorrow.getFullYear()}-${tomorrow.getMonth() + 1
      }-${tomorrow.getDate()}`;
  }
  calculateRowAll(index) {
    try {
      const request = { excelGroupId: this.excelGroupId, msIds: [] };
      console.log(request);

      const courierIds = [...this.apiRequestParams[index].courierIds];
      const date = `${this.apiRequestParams[index].datepicker.year}-${this.apiRequestParams[index].datepicker.month}-${this.apiRequestParams[index].datepicker.day}`;
      request.msIds.push({
        pickupDate: date,
        msId: this.apiRequestParams[index].msId,
        courierIds: 0,
      });
      this.apiRequestParams[index].loader = true;
      this.allExcelData[index].tempChoosenService = null
      this.calcultionApi(request, true);
    } catch (e) {
      console.log(e);
    }
  }
  calculateRow(j, index) {
    console.log('ppppp');
    const request = { excelGroupId: this.excelGroupId, msIds: [] };
    const courierIds = this.apiRequestParams[index].courierIds[j];
    const date = `${this.apiRequestParams[index].datepicker.year}-${this.apiRequestParams[index].datepicker.month}-${this.apiRequestParams[index].datepicker.day}`;
    request.msIds.push({
      pickupDate: date,
      msId: this.apiRequestParams[index].msId,
      courierIds: j,
    });
    this.apiRequestParams[index].loader = true;
    this.calcultionApi(request);
  }
  removeData(id) {
    //console.log('dddd',id)
    const apiReq = {
      action: 'ExcelSetActiveMode',
      excelGroupId: id,
      isActive: false,
    };
    this.apiService.executeRequest(apiReq).subscribe((response: any) => {
      if (this.loadedFileId == id) {
        this.sendExcelData = [];
      }
      this.loadUserExcel();
    });
  }
  checkAirWayBill(item) { }
  generateTime(responseData) {
    const start = responseData.pickupStartTimeRange.split(':')[0];
    const end = responseData.pickupEndTimeRange.split(':')[0];
    let numberOfPeriods = (Number(end) - Number(start)) / 3;
    numberOfPeriods = parseInt(String(numberOfPeriods));
    let pickupArray = [];
    let extendLastPeriod = false;
    if (numberOfPeriods % 2 !== 0) {
      extendLastPeriod = true;
    }
    if (responseData.courierName != 'UPS_Israel') {
      for (let x = 0; x < numberOfPeriods; x++) {
        const from = Number(start) + x * 3;
        let to = from + 3;
        if (extendLastPeriod && x === numberOfPeriods - 1) {
          to++;
        }
        to = to > 24 ? 24 : to;
        pickupArray.push({
          startTime: from + ':00',
          endTime: to + ':00',
        });
      }
    } else {
      if (responseData.pickupTimes != undefined) {
        pickupArray = [];

        const pickuptime = JSON.parse(responseData.pickupTimes);
        pickuptime.forEach((element, i) => {
          if (i == 0) {
            element.FromTime + ' - ' + element.ToTime;
          }
          pickupArray.push({
            startTime: element.FromTime,
            endTime: element.ToTime,
          });
        });
      } else {
      }
    }
    return pickupArray;
  }
  getDefaultTime(rate) {
    const u = this.generateTime(rate);
    return `${u[0].startTime}-${u[0].endTime}`;
  }
  excelRowDate = [];
  setExcelData(data, doupdate, isReferesh: boolean = false) {

    const oldData = JSON.parse(JSON.stringify(this.sendExcelData));
    this.sendExcelData = JSON.parse(JSON.stringify(data));
    this.sendExcelData.forEach(element => {
      const u = oldData.find((e) => e.msId == element.msId)
      element.checked = u?.checked
    });

    this.calculateRate();

    this.excelRowDate = [];
    // console.log(this.isExcelRowEdit);
    try {
      this.apiRequestParams1 = JSON.parse(JSON.stringify(this.apiRequestParams));
      this.apiRequestParams = [];
      this.sendExcelData.forEach((element, i) => {
        if (element.error != null) {
          element.pickupError =
            'Note: In order to avoid multiple deposits with the credit company,It is best to make one deposit that will suffice for all orders,If at the end there is money left, the credit card will be credited with the balance';
        }
        if (
          element.clientJson.ShipDetails &&
          element.clientJson.ShipDetails.Recipient
        ) {
          element.clientJson.ShipDetails.Recipient.country =
            element.clientJson.ShipDetails.Recipient.country == 'UK'
              ? 'GB'
              : element.clientJson.ShipDetails.Recipient.country;
          element.clientJson.ShipDetails.Shipper.country =
            element.clientJson.ShipDetails.Shipper.country == 'UK'
              ? 'GB'
              : element.clientJson.ShipDetails.Shipper.country;
        }
        this.isExcelRowEdit.push(false);
        let deliveryDate =
          element.rates && element.rates.data
            ? element.rates.data[0].deliveryTime
            : null;
        if (
          element.rates &&
          element.rates.data &&
          (element.rates.data[0].errMsg == '' ||
            element.rates.data[0].errMsg == null)
        ) {
          // console.log(element.rates);
          this.excelRowDate.push(
            element.rates
              ? this.setDate(element.rates.data[0].deliveryTime)
              : null
          );
        }
        let pickupdate = this.getTommorowDate();
        if (
          element.clientJson.ShipDetails &&
          element.clientJson.ShipDetails.EstimatedDeliveryDate?.pickupDate
        ) {
          pickupdate =
            element.clientJson.ShipDetails.EstimatedDeliveryDate?.pickupDate;
        } else {
        }

        let pickupdatepicker = this.setDate(pickupdate);
        const isChecked = element.isSelected == 1 ? true : false;
        this.apiRequestParams.push({
          pickupDate: pickupdate,
          msId: element.msId,
          courierIds: [],
          loader: false,
          selectedCourier: element.choosenService,
          choosenService: [],
          datepicker: pickupdatepicker,
          choosenTimeIndex: '',
          //isChecked: isChecked,
        });
        if (element.rates && element.rates.data) {
          element.rates.data = typeof element.rates.data === 'string'
            ? JSON.parse(element.rates.data)
            : element.rates.data;
          element.rates.data.forEach((e, index) => {
            this.apiRequestParams[i].choosenTimeIndex = '';
            if (element.isSelected == '1') {
              if (doupdate) {
              } else {
                if (e.errMsg == null || e.errMsg == '') {
                  pickupdate = this.getFormattedDate(e.pickupDate);
                  pickupdatepicker = this.setDate(pickupdate);
                  this.apiRequestParams[i].pickupDate =
                    this.apiRequestParams1[i].pickupDate;
                  this.apiRequestParams[i].datepicker =
                    this.apiRequestParams1[i].datepicker;
                  this.apiRequestParams[i].choosenTimeIndex =
                    this.apiRequestParams1[i].pickupTime;
                }
              }
            }

            if (this.apiRequestParams[i].selectedCourier == e.courierId) {
              if (
                !this.apiRequestParams[i].courierIds.includes(e.courierId) &&
                (e.errMsg == null || e.errMsg == '')
              ) {
                this.apiRequestParams[i].choosenService.push(e.courierId);
                this.apiRequestParams[i].courierIds.push(e.courierId);
                this.apiRequestParams[i].pickupTime =
                  e.pickupStartTimeRange?.slice(0, -3);
              }
            }
          });
        }
        element.isReferesh = isReferesh;
        if (this.sendExcelData[i]['isSelected'] == 1) {
          this.manageSelectedIds(this.sendExcelData[i].msId);
          //this.sendExcelData[i]['checked'] = true;
        } else {
          //this.sendExcelData[i]['checked'] = false;
        }
      });
    } catch (e) {
      console.log(e)
    }

    this.isloadingDone = true;
    setTimeout(() => {
      this.isloadingDone = true;
      //console.log('cfsds');
    }, 500);
    this.calculateTotalAmounts();
  }

  setDate(dt) {
    if (dt) {
      const t = dt.split('-');
      return { year: parseInt(t[0]), month: parseInt(t[1]), day: parseInt(t[2]) };
    }
    return null
  }
  showSearchAddress() {
    console.log('pp');
  }
  genratelableLoader: boolean = false;
  skipPickUpData: any = [];
  genrateLablecall() {

    let pickupIds = [];
    this.sendExcelData.forEach((e: any) => {
      if (e.statusId == 8) {
        pickupIds.push(e.pickupId);
      }
    });
    if (pickupIds.length > 0) {
      this.globalApiCallLoading = true;
      this.genratelableLoader = true;
      this.transmitReqType = 'transmit';
      let ids = pickupIds.join(',');
      this.callLabelpickupIdsApi(ids);
    }
  }
  callLabelpickupIdsApi(val, step = 1) {
    const executeObject: any = {
      clientJson: {
        pickupIds: val,
        step: step,
      },
    };
    this.generateLabelPopupErrorMsg = '';

    this.apiService
      .executeGetLabelByPickupId(executeObject)
      .subscribe((res: any) => {
        this.genratelableLoader = false;
        this.globalApiCallLoading = false;
        if (res.errors.code === 0) {
          this.skipPickUpData = res.data[0];
          if (this.transmitReqType == 'transmit') {
            this.showSkipPickupPopUp = true;
          } else {
            this.showGeneratePopUp = true;
          }
        } else {
          this.showSkipPickupPopUp = true;
          this.generateLabelPopupErrorMsg = res.errors.msg;
        }
      });
  }
  //
  hideFilter: boolean = true
  callLabelpickupIdsBulkSingleApi(index) {
    console.log(index, this.generateLabelStep2PickupId);
    const executeObject: any = {
      clientJson: {
        pickupId: this.generateLabelStep2PickupId[index],
        step: 2,
      },
    };
    const findIndex = this.skipPickUpData.findIndex(
      (e) => e.pickupId == this.generateLabelStep2PickupId[index]
    );
    this.skipPickUpData[findIndex].loader = true;
    //val.loader = true
    this.apiService
      .executeGetLabelByPickupId(executeObject)
      .subscribe((res: any) => {

        this.skipPickUpData[findIndex].loader = false;
        if (this.generateLabelStep2PickupId[index + 1]) {
          this.callLabelpickupIdsBulkSingleApi(index + 1);
        } else {
          this.showGeneratePopUp = false;
          this.genratelableLoader = false;
          this.globalApiCallLoading = false;
        }
      });
  }
  updatePickupTime(row) {
    this.pickupRow = row;
    this.pickupRow.shipClientJson = row.clientJson.ShipDetails;
    this.pickupRow.pickupDate =
      row.clientJson.ShipDetails.EstimatedDeliveryDate.pickupDate;
    const choosenService = this.courierUniqueList.filter((res) => {
      return res.courierId == row.courierId;
    });
    this.translates
      .get('home.pickup_time.Select time')
      .subscribe((translatedString) => {
        this.pickUpTimeSelected = translatedString;
      });
    console.log(choosenService);
    const courierName = choosenService[0].parent;
    console.log(this.pickupRow, choosenService);
    this.showPopUp = true;
    this.showPopUpDisplay = false;
  }
  usedAmount = 0;
  calculateTotalAmounts() {
    this.allTotal = 0;
    this.usedAmount = 0;
    this.rowtotal = 0;
    // console.log('--==--',this.sendExcelData)
    this.sendExcelData.forEach((element, i) => {
      let id = element.choosenService;

      if (element.rates) {
        const data = element.rates ? element.rates.data : '';
        // console.log('llkok',data);
        const total = data?.find((element) => element.courierId == id) || {};
        if (
          total['totalPrice_' + this.selectedCurrency.code] !== '' &&
          total['totalPrice_' + this.selectedCurrency.code] !== null &&
          total['totalPrice_' + this.selectedCurrency.code] !== undefined
        ) {
          this.allTotal =
            this.allTotal +
            parseFloat(total['totalPrice_' + this.selectedCurrency.code]);
        }
        if (element.checked) {
          const id = element.choosenService;
          const data = element.rates.data;
          const found = data?.find((element) => element.courierId == id) || {};
          // console.log('mmm',found.totalPrice_EUR);
          if (
            found['totalPrice_' + this.selectedCurrency.code] !== '' &&
            found['totalPrice_' + this.selectedCurrency.code] !== null &&
            found['totalPrice_' + this.selectedCurrency.code] !== undefined
          ) {
            this.rowtotal =
              this.rowtotal +
              parseFloat(found['totalPrice_' + this.selectedCurrency.code]);
          }
        }
        if (element.statusId == 8) {
          const data = element.rates ? element.rates.data : '';
          // console.log('llkok',data);
          const total = data?.find((element) => element.courierId == id) || {};
          if (
            total['totalPrice_' + this.selectedCurrency.code] !== '' &&
            total['totalPrice_' + this.selectedCurrency.code] !== null &&
            total['totalPrice_' + this.selectedCurrency.code] !== undefined
          ) {
            this.usedAmount =
              this.usedAmount +
              parseFloat(total['totalPrice_' + this.selectedCurrency.code]);
          }
        }
      }
    });
  }
  openPrepaid() {
    this.eventEmitterService.onShowPrePaidPopup();
  }
  conitnueBtnText: string = 'Continue without Transmit';
  cancelBtnText: string = '';
  confirmBoxText() {
    this.translates
      .get('home.ord.Continue without Transmit')
      .subscribe((translatedString) => {
        this.conitnueBtnText = translatedString;
      });
    this.translates.get('home.ord.Cancel').subscribe((translatedString) => {
      this.cancelBtnText = translatedString;
    });
  }
  isOpen = [];
  popoverTitle2: string = '';
  popoverMessage1: string = '';
  confirmClicked1: boolean = false;
  cancelClicked1: boolean = false;
  confirmShipMentClicked1: boolean = false;
  cancelShipmentClicked1: boolean = false;
  callLabelApi(val, i, step = 1) {
    const executeObject: any = {
      clientJson: {
        pickupId: val.pickupId,
        step: step,
      },
    };
    // console.log('sdds',executeObject);
    // return;
    this.apiService
      .executeGetLabelByPickupId(executeObject)
      .subscribe((res: any) => {
        this.genratelableLoader = false;
        this.globalApiCallLoading = false;
        console.log('fgdfg', res);
        if (res.errors.code === 0) {
          if (res.data[0][0].labelURL) {
            window.open(res.data[0][0].labelURL, '_blank');
          } else {
            this.isOpen[i] = true;
            this.translates
              .get('home.invoice.labelBlankPopupMessage')
              .subscribe((translatedString) => {
                this.popoverTitle2 = translatedString;
              });
            this.translates
              .get('home.invoice.confirmlBlankMassage')
              .subscribe((translatedString) => {
                this.popoverMessage1 = translatedString;
              });
            this.translates
              .get('home.invoice.labelBlankPopupMessage')
              .subscribe((translatedString) => {
                this.popoverTitle3 = translatedString;
              });
            this.translates
              .get('home.invoice.confirmlBlankMassage')
              .subscribe((translatedString) => {
                this.popoverMessage2 = translatedString;
              });
          }
        } else {
          this.eventEmitterService.onErrorEmit(res.errors.msg);
        }
      });
  }
  downloadSpinner: boolean = false;
  downloadDocuments() {
    const executeObject: any = {
      action: 'DownloadExcelDocuments',
      excelId: this.excelGroupId,
    };
    let workbook = new Workbook();
    if (!this.downloadSpinner) {
      this.downloadSpinner = true;

      this.apiService.executeRequest(executeObject).subscribe((res: any) => {
        this.downloadSpinner = false;
        if (res.errors.code === 0) {
          console.log(res.data[0]);
          let worksheet = workbook.addWorksheet('ExcelData');
          let header = Object.keys(res.data[0][0]);
          let headerRow = worksheet.addRow(header);
          for (let x1 of res.data[0]) {
            let x2 = Object.keys(x1);
            let temp = [];
            for (let y of x2) {
              temp.push(x1[y]);
            }
            worksheet.addRow(temp);
          }
          let fname = 'ExcelData';

          //add data and file name and download
          workbook.xlsx.writeBuffer().then((data) => {
            let blob = new Blob([data], {
              type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
            fs.saveAs(blob, fname + '-' + new Date().valueOf() + '.xlsx');
          });
        } else {
        }
      });
    }
  }
  downloadExcelGridData: any[] = []
  showGridPopup: boolean = false;
  isDownloadExcel: boolean = false
  downloadExcel() {
    const executeObject: any = {
      action: 'ExcelLoadClientValues',
      excelGroupId: this.excelGroupId,
    };
    let workbook = new Workbook();
    if (!this.isDownloadExcel) {
      this.isDownloadExcel = true;

      this.apiService.executeRequest(executeObject).subscribe((res: any) => {
        this.isDownloadExcel = false;
        if (res.errors.code === 0) {
          // console.log(res.data[0]);
          this.downloadExcelGridData = res.data[0];
          this.showGridPopup = true
        } else {
        }
      });
    }
  }
  labelError = '';

  continueTransmit(pickupId) {
    const executeObject: any = {
      clientJson: {
        step: '2',
        pickupId: pickupId,
      },
    };
    this.labelError = '';
    this.apiService
      .executeGetLabelByPickupId(executeObject)
      .subscribe((res: any) => {
        if (res.errors.code === 0) {
          if (res.data[0][0].labelURL) {
            window.open(res.data[0][0].labelURL, '_blank');
          }
        } else {
          this.labelError = res.errors.msg;
        }
      });
  }
  globalCoupon: string = '';
  coupon: string = '';
  couponError: string = '';
  showChargeService: boolean = false;
  varifyToken() {
    this.couponError = '';
    const req = {
      action: 'VerifyCoupon2',
      coupon: this.coupon,
    };
    this.apiService
      .executeRequest(req)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((response: any) => {
        this.loading = false;
        if (response.errors.code === 0) {
          this.globalCoupon = this.coupon;

          if (
            response.data[0][0].isSystem != undefined &&
            response.data[0][0].isSystem == 1
          ) {
            this.showChargeService = true;
          } else {
          }
        } else {
          this.couponError = response.errors.msg;
          console.log(this.couponError);
        }
      });
  }
  link: string = '';
  copyText: string = 'Copy';
  copyLink() {
    navigator.clipboard.writeText(this.link);
    this.copyText = 'Copied';
    setTimeout(() => {
      this.copyText = 'Copy';
    }, 3000);
  }
  refreshRow(val: any) {
    this.refereshRowEmit(val, true, true);
  }
  refereshRowEmit(val: any, doupdate = true, isReferesh = true) {
    console.log(val);
    this.allExcelData = this.allExcelData.map((element: any) => {
      const i = val.findIndex((g: any) => element.msId == g.msId);
      if (i > -1) element = val[i];
      return element;
    });
    //this.allExcelData[index] = val
    console.log('gggg', this.allExcelData)
    this.setExcelData(this.allExcelData, doupdate, isReferesh);
  }
  insuranceChecker(e) {
    if (
      this.sendExcelData[e].clientJson.ShipDetails.insuranceAmount == '' ||
      this.sendExcelData[e].clientJson.ShipDetails.insuranceAmount == null
    ) {
      this.sendExcelData[e].clientJson.ShipDetails.insuranceAmount = 0;
    }
  }
  calculateRowAllEmit(ival: any, type: string) {
    // save api
    console.log(ival, type)
    try {
      this.apiRequestParams[ival.i].loader = true;
      const val = this.sendExcelData[ival.i].clientJson.ShipDetails.Packages;

      this.sendExcelData[ival.i].clientJson.ShipDetails.isSelected = 1;

      if (
        this.sendExcelData[ival.i].clientJson.ShipDetails.Recipient.city == ''
      ) {
        this.sendExcelData[
          ival.i
        ].clientJson.ShipDetails.Recipient.isCountryOnly = true;
      }
      if (
        this.sendExcelData[ival.i].clientJson.ShipDetails.Shipper.city == ''
      ) {
        this.sendExcelData[
          ival.i
        ].clientJson.ShipDetails.Shipper.isCountryOnly = true;
      }
      this.insuranceChecker(ival.i);
      const req = this.sendExcelData[ival.i].clientJson;
      req.ShipDetails.currency = this.selectedCurrency.code;
      if (!req.ShipDetails.EstimatedDeliveryDate) {
        req.ShipDetails.EstimatedDeliveryDate = {};
      }
      // console.log(this.apiRequestParams[
      //   ival.i
      // ].pickupTime)
      // req.ShipDetails.EstimatedDeliveryDate.pickupTime = this.apiRequestParams[ival.i].pickupTime;
      req.ShipDetails.EstimatedDeliveryDate.pickupTime = undefined;
      // req.ShipDetails.EstimatedDeliveryDate.pickupTime = this.apiRequestParams[
      //   ival.i
      // ].pickupTime?.slice(0, -3);
      // console.log(this.sendExcelData[ival.i]);
      let actionRequest;
      req.ShipDetails.isBusiness = 'true';

      if (this.sendExcelData[ival.i].clientJson.ShipDetails.systemType == 3) {
        req.ShipDetails.isSelected = 1;
        req.ShipDetails.msId = this.sendExcelData[ival.i].msId;
        actionRequest = {
          action: 'SaveStoreChanges',
          storeId: this.sendExcelData[ival.i].storeId,
          msId: this.sendExcelData[ival.i].msId,
          clientJson: { ...req },
        };
      } else {
        actionRequest = {
          action: 'SaveExcelChanges',
          excelGroupId: this.sendExcelData[ival.i].excelGroupId,
          msId: this.sendExcelData[ival.i].msId,
          clientJson: { ...req },
        };
      }

      this.apiService
        .executeRequest(actionRequest)
        .subscribe((response: any) => {
          // console.log(response);
          this.apiRequestParams[ival.i].loader = true;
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
                (a, b) => a.totalPrice_EUR - b.totalPrice_EUR
              );
            } catch (e) {
              //data.rates = null
            }
            console.log('ppp', type, this.sendExcelData[ival.i].checked)
            data.checked = this.sendExcelData[ival.i].checked
            this.sendExcelData[ival.i] = data;
            console.log(this.sendExcelData, this.sendExcelData[ival.i].checked)

            if (type == 'rates') {
              this.calculateRowAll(ival.i);
            } else {
              this.sendRowParcel(
                ival.item.choosenService,
                ival.i,
                ival.newItem
              );
            }
            //this.message = 'Save Successfully';
            //this.excelRowUpdated.emit();

            //this.calculateRowAllEmmitter.emit(e);
          } else {
            //this.errorMessage = response.errors.msg;
            //console.log(this.errorMessage);
            // this.cdref.detectChanges();
          }
        });
    } catch (e) {
      console.log(e);
    }
    // end seve api
  }
  genratelableCallStarted: boolean = false;
  bulkgenratelable() {
    let o: any = [];
    let time: any = '';
    const allSelectedIds = this.selectedIds.toString();
    console.log(this.selectedIds, allSelectedIds, this.sendExcelData);
    try {
      if (allSelectedIds != '') {
        this.sendExcelData.forEach((e: any) => {
          if (e.checked == true) {
            if((!e.clientJson.ShipDetails.courierId || e.clientJson.ShipDetails.courierId ==0 ) && e.choosenService){
              e.clientJson.ShipDetails.courierId = e.choosenService
            }
            if (e.clientJson.ShipDetails.courierId && e.clientJson.ShipDetails.courierId !=0) {
              const pickupDate = e.pickupDate ? e.pickupDate.split('T') : [''];
              this.apiRequestParams.forEach((val: any) => {
                if (val.msId == e.msId) {
                  time = val.pickupTime;
                }
              });
              
              o.push({
                msId: e.msId,
                courierId: e.clientJson.ShipDetails.courierId,
                pickupDate: pickupDate[0],
                pickupTime: time,
                currency: this.selectedCurrency.code,
              });
            } else {
              console.log('...',e)
              // this.translates
              //   .get('common.shiptool.Service Not Selected')
              //   .subscribe((translatedString) => {
              //     //courierNotSelectedValidateError
              //     e.error = translatedString
              //   });
              e.error = 'Service Not Selected'
            }

          }
        });
        const shipStatus = {
          excelGroupId: this.excelGroupId,
          msIds: o,
        };
        console.log('ooo', o);
        //return
        if (o.length > 0) {
          this.globalApiCallLoading = true;
          this.genratelableCallStarted = true;

          this.startAutoShipApiRequest(shipStatus);
        }
      } else {
        alert('Please choose atleast one row');
      }
    } catch (e) {
      console.log(e);
    }
  }
  bulkSkipPickup() {
    // this.genratelableCallStarted = true;
    let o: any = [];
    let time: any = '';
    console.log(this.sendExcelData);
    const allSelectedIds = this.selectedIds.toString();
    try {
      if (allSelectedIds != '') {
        this.sendExcelData.forEach((e: any) => {
          if (e.checked == true && (e.statusId == 7 || e.statusId == 5)) {
            const pickupDate = e.pickupDate ? e.pickupDate.split('T') : [''];
            this.apiRequestParams.forEach((val: any) => {
              if (val.msId == e.msId) {
                time = val.pickupTime;
              }
            });
            o.push({
              msId: e.msId,
              courierId: e.choosenService,
              pickupDate: pickupDate[0],
              pickupTime: time,
              currency: this.selectedCurrency.code,
              pickupType: 4,
            });
          }
        });
        if (o.length > 0) {
          const shipStatus = {
            excelGroupId: this.excelGroupId,
            msIds: o,
          };
          this.globalApiCallLoading = true;
          this.autoShipApi(shipStatus);
        }
      } else {
        alert('Please choose atleast one row');
      }
    } catch (e) {
      console.log(e);
    }
  }

  selectedInvoiceItems: any = [];
  callBulkTransmission: boolean = false;
  invoiceIndex: number = 0;
  bulkTransmit() {
    this.showInvoiceTransmitApi = false;

    console.log(this.selectedInvoiceItems);
    if (this.selectedInvoiceItems.length > 0) {
      this.callBulkTransmission = true;
      this.invoiceIndex = 0;
      this.transmitInvoice();
    }
  }
  invoiceClosed() {
    console.log('lokokok');
    this.showInvoice = false;
    this.invoiceIndex = this.invoiceIndex + 1;
    this.showInvoiceTransmitApi = false;

    if (this.selectedInvoiceItems[this.invoiceIndex]) {
      setTimeout(() => {

        this.transmitInvoice();
      }, 1000);
    } else {
      this.callBulkTransmission = false
      this.loadExcelData(this.excelGroupId);
    }
  }
  transmitInvoice() {
    console.log('000', this.callBulkTransmission)
    if (
      this.callBulkTransmission &&
      this.selectedInvoiceItems[this.invoiceIndex]
    ) {
      console.log(this.selectedInvoiceItems);
      this.invoicePickUpID =
        this.selectedInvoiceItems[this.invoiceIndex].pickupId;
      this.courierId = undefined;
      this.showInvoiceTransmitApi = true;
      this.showInvoice = true;
    } else {
      this.callBulkTransmission = false;
    }
  }
  showSkipPickupPopUp: boolean = false;
  getCountry(code: string) {
    const c = this.countryList.find((e: any) => e.code == code);

    return c?.name;
  }
  contiueWithoutTransmit() {
    const pickid = this.skipPickUpData.filter((e: any) => e.checked);
    if (pickid.length == 0) {
      return;
    }
    const pickupid = pickid.map((e: any) => e.pickupId);
    this.selectedInvoiceItems = this.sendExcelData.filter((e) => {
      return pickupid.indexOf(e.pickupId) > -1;
    });
    this.showSkipPickupPopUp = false;
    console.log('gggg', pickid, this.selectedInvoiceItems);
    this.bulkTransmit();
    /*if (pickid.length > 0) {
      const y = [];
      pickid
        .forEach((e) => {
          const executeObject: any = {
            clientJson: {
              pickupId: e.pickupId,
              step: 1,
            },
          };
          y.push(this.apiService.executeGetLabelByPickupId(executeObject));
        })
        this.genratelableLoader = true;
        this.globalApiCallLoading = true;
        forkJoin(y).subscribe((res:any)=>{ 
          this.genratelableLoader = false;
          this.globalApiCallLoading = false;
          this.showSkipPickupPopUp = false;
         
        
        });
    }*/
  }
  showGeneratePopUp: boolean = false;
  transmitReqType: string = '';
  generateLabelPopupErrorMsg: string = '';
  generateBulkLable() {
    let pickupIds = [];
    this.sendExcelData.forEach((e: any) => {
      if (e.statusId == 8) {
        pickupIds.push(e.pickupId);
      }
    });
    if (pickupIds.length > 0) {
      this.transmitReqType = 'label';
      this.globalApiCallLoading = true;
      this.genratelableLoader = true;
      let ids = pickupIds.join(',');
      this.callLabelpickupIdsApi(ids, 1);
    }
  }
  generateLabelStep2PickupId: any;
  generateBulkLableFromPopup() {
    this.transmitReqType = 'label';

    let pickid = this.skipPickUpData.filter((e: any) => {
      console.log(e);
      if (e.checked) {
        return true;
      }
    });
    console.log(pickid);

    if (pickid.length == 0) {
      alert('Please select at least one row')
      return;
    }
    this.globalApiCallLoading = true;
    this.genratelableLoader = true;
    this.generateLabelStep2PickupId = pickid.map((e: any) => e.pickupId);
    console.log(this.generateLabelStep2PickupId);

    this.callLabelpickupIdsBulkSingleApi(0);
  }
  openPickupConfirmPopup: boolean = false;
  selectAllPickUp(ev) {
    console.log(ev);
    this.skipPickUpData = this.skipPickUpData.map((e: any) => {
      e.checked =
        e.CommercialInvoiceTransmissionTypeId != 2 &&
          e.CommercialInvoiceTransmissionTypeId != 5 &&
          e.CommercialInvoiceTransmissionTypeId != 3
          ? ev.target.checked
          : false;
      return e;
    });
    console.log(this.skipPickUpData);
  }
  selectAllPickUpForGenerateLabel(ev) {
    this.skipPickUpData = this.skipPickUpData.map((e: any) => {
      e.checked = !(e.trackingNumber && e.trackingNumber != '')
        ? ev.target.checked
        : false;
      return e;
    });
    console.log(this.skipPickUpData);
  }
  confirmCancelOpen: boolean = false;
  popoverTitle3: string = '';
  popoverMessage2: string = '';
  cancelShipmentPickups() {
    console.log('--===')
    const u = this.sendExcelData.filter((e) => e.statusId == 8 && e.checked);
    console.log('pp--pp', u)
    if (u.length > 0) {
      this.globalApiCallLoading = true
      from(u).pipe(
        concatMap((e: any) => this.apiService.executeCancelPickUp({
          clientJson: {
            courierId: e.choosenService,
            pickupId: e.pickupId,
            pickupAuthorization: e.pickupAuthorization,
          },
        }))
      ).subscribe(
        (response) => {
          this.globalApiCallLoading = false;
          this.loadExcelData(this.excelGroupId);

        },
        (error) => console.error('Error:', error),
        () => console.log('All requests completed')
      );
    }

  }
  showNeedGenerateLabel(item) {
    return this.functionsService.showNeedGenerateLabel(item, this.hide_completed)
  }
  hideNeedGenerateLabel(item) {
    return this.functionsService.showGenerateLabel(item, this.hide_completed)
  }
  showTransmitted(item) {
    return this.functionsService.showTransmitted(item, this.hide_completed)
  }
  hideTransmitted(item) {
    return this.functionsService.hideTransmitted(item, this.hide_completed)
  }
  showPickupApproved(item) {
    return this.functionsService.showPickupApproved(item, this.hide_completed)
  }
  hidePickupApproved(item) {
    return this.functionsService.hidePickupApproved(item, this.hide_completed)
  }
  isDefaultCommercialInvoice: boolean = false
  openInvoice(e: any) {
    this.isDefaultCommercialInvoice = true;

    this.excelGroupId = e
    this.showInvoice = true;
  }
}

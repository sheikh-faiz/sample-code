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
  Inject,
} from '@angular/core';
import { ApiService } from 'src/app/services/api.service';
import { WindowService } from 'src/app/services/window.service';
import { isPlatformBrowser } from '@angular/common';
import { elementAt, map, switchMap, takeUntil } from 'rxjs/operators';
import { EventEmitterService } from 'src/app/services/event-emitter.service';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { LocalizeRouterService } from '@gilsdav/ngx-translate-router';
import { Router } from '@angular/router';
import { CurrencyModel } from 'src/app/models/brand.model';
import { TranslateService } from '@ngx-translate/core';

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
  selector: 'app-shiping-tool-excel',
  templateUrl: './shiping-tool-excel.component.html',
  styleUrls: ['./shiping-tool-excel.component.scss'],
})
export class ShipingToolExcelComponent implements OnInit {
  assetUrl = environment.assetsUrl;
  @Input() loggedIn!: any;
  isRecalculate: boolean = false;
  isSendParcel: boolean = false;
  sendingParcel: boolean = false;
  isEdit: boolean = false;
  editedExcelRowId: any = null;
  isExcelRowEdit: any = [];
  pickupRow!: any;
  showPopUp: boolean = false;
  showPopUpDisplay: boolean = false;
  parcelDetail: any[] = [];
  excelGroupId!: number;
  public showCancelPopupState: boolean = false;
  public cacheItemToDelete!: any;
  public messagePopupState: boolean = false;
  isGenerateLabel: boolean = false;
  showFbError: boolean = false;
  isSendMyParcel: boolean = false;
  date: { year: number; month: number };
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
  public excelFileName!: string;
  private allowedTypes: Array<string> = ['xlsx', 'xls', 'csv'];
  public sendExcelData: any = [];
  apiRequestParams: any = [];
  public historyExcelData: string[] = [];
  pickUpTimeSelected: string = '';
  weights: any = [
    {
      totalDimensionalWeightModel: 0,
      totalWeightModel: 0,
    },
  ];
  rowData: any = [];
  public manufacturedCountries: string[] = [];
  @ViewChild('filesUpload', { read: ElementRef }) filesUpload: ElementRef;
  messagePopupValue!: string;
  showCancelLoader!: boolean;
  loading!: boolean;
  receiptPaymentId!: any;
  receiptPasstoken!: any;
  showReceiptPopup!: boolean;
  public courierUniqueList: any = [];
  invoicePickUpID: any;
  showInvoice: boolean = false;
  setPickupRequest: any[] = [];
  constructor(
    private apiService: ApiService,
    private eventEmitterService: EventEmitterService,
    @Inject(PLATFORM_ID) private platformId: any,
    private toaster: ToastrService,
    private localize: LocalizeRouterService,
    public router: Router,
    public translates: TranslateService
  ) {
    eventEmitterService.subsSelectedCurrency =
      eventEmitterService.invokeSelectedCurrency
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((currencyobject: string) => {
          this.selectedCurrency = currencyobject;
        });
    this.eventEmitterService.selectedCurrency.subscribe((e: CurrencyModel) => {
      console.log('fff');
      if (e.code != undefined && e.currencyId != undefined) {
        this.selectedCurrency = e;
        this.calculateTotalAmounts();
      }
    });
    eventEmitterService.subsCloseInvoiceVar =
      eventEmitterService.invokeCloseInvoice.subscribe(() => {
        this.showInvoice = false;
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

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.courierUniqueList = JSON.parse(
        localStorage.getItem('courierUniqueList')
      );
    }
    this.setParcelData();
  }
  setParcelData() {
    this.isExcelRowEdit = [];
    this.doesExcelFileLoaded = true;
    this.setExcelData(this.rowData, false);
    this.excelGroupId = this.sendExcelData[0].excelGroupId;
    this.loadUserExcel();
  }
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

  assignTodayString() {
    const MyDate = new Date();
    this.todayString =
      MyDate.getFullYear() +
      '-' +
      ('0' + (MyDate.getMonth() + 1)).slice(-2) +
      '-' +
      ('0' + MyDate.getDate()).slice(-2);
  }
  doesExcelFileLoaded = false;
  isloadingDone = true;
  sendMyParcel() {}
  selectAllExcelRow($event) {
    this.sendExcelData.forEach((element: any) => {
      this.selectedValue({ event: $event, id: element.msId });
    });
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
    rates.sort((a, b) => parseFloat(a.price_EUR) - parseFloat(b.price_EUR));
    return rates[0] ? rates[0] : {};
  }
  calculation() {
    console.log('ghj', this.selectedIds);
    const allSelectedIds = this.selectedIds.toString();
    if (allSelectedIds != '') {
      console.log(this.apiRequestParams);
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
      alert('PLease choose atleast one row');
    }
  }

  calcultionApi(fileData) {
    this.isCalculating = true;
    this.isCalculated = true;
    this.calculateCallStarted = true;
    fileData.isEstimation = true
    this.apiService.excecuteCompareRatesExcel(fileData).subscribe(
      (response: any) => {
        console.log(response);
        this.setExcelData(response.data[0], false);
        this.calculateRate();
        if (this.isRecalculate) {
          this.isSendParcel = true;
        }
        this.calculateCallStarted = false;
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
      if (this.sendExcelData[i]['isSelected'] == 1) {
        this.manageSelectedIds(this.sendExcelData[i].msId);
        this.sendExcelData[i]['checked'] = true;
      } else {
        this.sendExcelData[i]['checked'] = false;
      }
      // console.log('jjkjk',this.sendExcelData[i].rates);
      // console.log("mshhh",element);
      try {
        const rates =
          this.sendExcelData[i].rates &&
          typeof this.sendExcelData[i].rates == 'string'
            ? JSON.parse(this.sendExcelData[i].rates)
            : null;
        if (rates) {
          const choosenService = this.getMinimumRate(rates.data);
          if (element.courierId == null) {
            this.sendExcelData[i]['choosenService'] = choosenService.courierId;
          } else {
            this.sendExcelData[i]['choosenService'] = element.courierId;
          }

          if (this.sendExcelData[i]['isSelected'] == 1) {
            this.setService(choosenService.courierId, i, element.msId);
          }
          element.rates = JSON.parse(element.rates);
        }
      } catch (e) {
        console.log(e)
        //alert('Incorrect Json');
      }
      try {
        element.clientJson =
          element.clientJson && typeof element.clientJson == 'string'
            ? JSON.parse(element.clientJson)
            : element.clientJson;
      } catch (e) {}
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
  loadUserExcel() {
    const shipStatus = {
      action: 'UserExcels',
    };
    this.apiService.executeRequest(shipStatus).subscribe((response: any) => {
      const ExcelShipData = response.data[0].map((e) => {
        e.iTime = e.iTime.split('T')[0];
        return e;
      });
      console.log('900pk', ExcelShipData);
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
  loadExcelData(id) {
    const shipStatus = {
      action: 'LoadExcelHistory',
      excelGroupId: id,
    };
    this.loadedFileId = id;
    this.isExcelRowEdit = [];
    this.apiService.executeRequest(shipStatus).subscribe((response: any) => {
      this.isSendParcel = true;
      this.setExcelData(response.data[0], true);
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
  excelRequest: any[] = [];
  calculateRowAllEmmitter(e: any) {
    this.calculateRowAll(e);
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
      this.sendRowParcel(e.item.choosenService, e.i, item);
    } else {
      this.apiRequestParams[e.i].generateLabelError = true;
    }
  }
  setUpPickupEmmitter(e: any, item) {
    console.log(e);
    this.setUpPickup(e.item, e.i, item);
  }
  chooseServiceFromChildComponent(e: any) {
    console.log(e);
    this.chooseService(e.courierId, e.i, e.item, e.event);
  }
  chooseService(courierId, i, item, e) {
    console.log(courierId, e.target);
    if (e.target.checked) {
      this.parcelDetail.push({
        msId: item.msId,
        courierId: courierId,
      });
      console.log(
        this.apiRequestParams[i].courierIds.includes(courierId),
        courierId
      );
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
    console.log(this.apiRequestParams[i]);
    let courierIds = [];
    this.parcelDetail.forEach((e) => {
      courierIds.push(e.courierId);
    });
    //this.apiRequestParams[i].courierIds = courierIds;
    this.apiRequestParams[i].msId = item.msId;
  }

  setService(courierId, i, item) {}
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

      this.apiService.excecuteStartAutoPickup(shipStatus).subscribe(
        (response: any) => {
          this.sendingBulkPickup = false;

          this.calculateRate();
        },
        (error) => {
          this.sendingParcel = false;
        }
      );
    }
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
    console.log(o);
    console.log(this.apiRequestParams);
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
    this.apiService.excecuteStartAutoShipping(shipStatus).subscribe(
      (response: any) => {
        this.isSendParcel = true;
        this.isGenerateLabel = false;
        this.setExcelData(response.data[0], false);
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
      action: 'deleteexcelfile',
      excelGroupId: id,
    };

    this.apiService.executeRequest(shipStatus).subscribe(
      (res: any) => {
        if (res.errors.code != 0) {
          alert(res.errors.msg);
        } else {
          this.loadHistoryData(this.excelGroupId);
        }
      },
      (error) => {
        this.sendingParcel = false; //
      }
    );
  }
  updateExcel() {}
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
  showInvoiceFunc(pickUpId) {
    this.invoicePickUpID = pickUpId;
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
          this.setExcelData(response.data[0], false);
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
    return `${tomorrow.getFullYear()}-${
      tomorrow.getMonth() + 1
    }-${tomorrow.getDate()}`;
  }
  getFormattedDate(date) {
    var tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate());
    return `${tomorrow.getFullYear()}-${
      tomorrow.getMonth() + 1
    }-${tomorrow.getDate()}`;
  }
  calculateRowAll(index) {
    const request = { excelGroupId: this.excelGroupId, msIds: [] };
    const courierIds = [...this.apiRequestParams[index].courierIds];
    const date = `${this.apiRequestParams[index].datepicker.year}-${this.apiRequestParams[index].datepicker.month}-${this.apiRequestParams[index].datepicker.day}`;
    request.msIds.push({
      pickupDate: date,
      msId: this.apiRequestParams[index].msId,
      courierIds: 0,
    });
    this.apiRequestParams[index].loader = true;
    // if (allSelectedIds != '') {
    //   const fileData = {
    //     excelGroupId: this.sendExcelData[0].excelGroupId,
    //     msIds: allSelectedIds,
    //   };
    this.calcultionApi(request);
  }
  calculateRow(j, index) {
    const request = { excelGroupId: this.excelGroupId, msIds: [] };
    const courierIds = this.apiRequestParams[index].courierIds[j];
    const date = `${this.apiRequestParams[index].datepicker.year}-${this.apiRequestParams[index].datepicker.month}-${this.apiRequestParams[index].datepicker.day}`;
    request.msIds.push({
      pickupDate: date,
      msId: this.apiRequestParams[index].msId,
      courierIds: j,
    });
    this.apiRequestParams[index].loader = true;
    // if (allSelectedIds != '') {
    //   const fileData = {
    //     excelGroupId: this.sendExcelData[0].excelGroupId,
    //     msIds: allSelectedIds,
    //   };
    console.log(request);
    this.calcultionApi(request);
  }
  removeData(id) {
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
  checkAirWayBill(item) {}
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
  excelRowDate: any[] = [];
  setExcelData(data, doupdate) {
    this.sendExcelData = data;

    this.calculateRate();
    this.excelRowDate = [];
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
        isChecked: isChecked,
      });
      if (element.rates && element.rates.data) {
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
                console.log(this.apiRequestParams1[i].choosenTimeIndex);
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
              this.apiRequestParams[i].pickupTime = e.pickupStartTimeRange;
            }
          }
        });
      }

      if (this.sendExcelData[i]['isSelected'] == 1) {
        this.manageSelectedIds(this.sendExcelData[i].msId);
        this.sendExcelData[i]['checked'] = true;
      } else {
        this.sendExcelData[i]['checked'] = false;
      }
    });
    console.log(this.sendExcelData);
    setTimeout(() => {
      this.isloadingDone = true;
    }, 100);
    this.calculateTotalAmounts();
  }

  setDate(dt) {
    const t = dt.split('-');
    return { year: parseInt(t[0]), month: parseInt(t[1]), day: parseInt(t[2]) };
  }
  showSearchAddress() {
    console.log('pp');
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
  usedAmount: any = 0;
  calculateTotalAmounts() {
    this.allTotal = 0;
    this.usedAmount = 0;
    this.rowtotal = 0;
    this.sendExcelData.forEach((element, i) => {
      let id = element.choosenService;

      if (element.rates) {
        const data = element.rates ? element.rates.data : '';
        // console.log('llkok',data);
        const total = data.find((element) => element.courierId == id);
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
          const found = data.find((element) => element.courierId == id);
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
          const total = data.find((element) => element.courierId == id);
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
}

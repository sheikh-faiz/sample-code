import { isPlatformBrowser } from '@angular/common';
import { environment } from './../../../../environments/environment';
import {
  ChangeDetectorRef,
  EventEmitter,
  Inject,
  Input,
  Output,
  PLATFORM_ID,
} from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/services/api.service';
import { EventEmitterService } from 'src/app/services/event-emitter.service';
import { TranslateService } from '@ngx-translate/core';
import { ValidationService } from 'src/app/services/bulkordervalidator.service';

@Component({
  selector: 'app-edit-excel-courier-action',
  templateUrl: './edit-excel-courier-action.component.html',
  styleUrls: ['./edit-excel-courier-action.component.scss'],
})
export class EditExcelCourierActionComponent implements OnInit {
  @Output() calculateRowAllEmmitter = new EventEmitter();
  @Output() quickOrderEmit = new EventEmitter();
  @Output() sendRowParcelEmmitter = new EventEmitter();
  @Output() setUpPickupEmmitter = new EventEmitter();
  @Output() openInvoiceEmmiter = new EventEmitter();
  @Output() refereshRowEmit = new EventEmitter();
  @Input() apiRequestParams!: any;
  @Input() item!: any;
  @Input() i!: any;
  @Input() invoice_type!: any;
  @Input() isQuickOrder: boolean = false;
  @Input() historyReq: string = 'LoadExcelHistory';
  @Input() storeName: string = '';
  @Input() source: string = 'store';
  @Input() getQuoteClass: string = '';
  @Output() openEditPop = new EventEmitter();

  assetUrl = environment.assetsUrl;
  statusColor: any = {
    2: 'text-dark',
    3: 'text-dark',
    4: 'text-danger',
    5: 'text-dark',
    6: 'text-dark',
    7: 'text-danger',
    8: 'text-success',
    9: 'text-dark',
    10: 'text-dark',
  };
  isAllError = true;
  constructor(
    private eventEmitterService: EventEmitterService,
    private cdref: ChangeDetectorRef,
    private apiService: ApiService,
    @Inject(PLATFORM_ID) private platformId: any,
    public translate_service: TranslateService,
    public validator: ValidationService
  ) {
    eventEmitterService.subsCloseInvoiceVar =
      eventEmitterService.invokeCloseInvoice.subscribe(() => {
        this.showInvoice = false;
        // this.refereshRow()
      });
    this.translate_service.onLangChange.subscribe((e) => {
      this.confirmBoxText();
    });
  }

  ngOnInit(): void {
    // get price for showing in choosend service value in coupon
    const rate = this.item.rates?.data?.find(
      (e: any) => e.courierId == this.item.choosenService
    );
    if (this.item.clientJson && this.item.clientJson.ShipDetails && rate) {
      this.item.clientJson.ShipDetails = {
        ...this.item.clientJson.ShipDetails,
        ...rate,
      };
    }
    // console.log('---',this.apiRequestParams[this.i])
    // console.log(this.apiRequestParams[this.i]);
    this.confirmBoxText();
    // console.log('dddd',this.item);
  }
  checkRateError() {
    let error = true;
    if (this.item.rates && this.item.rates.data) {
      this.item.rates?.data.forEach((element) => {
        if (element.errMsg === null) {
          error = false;
        }
      });
    }
    return error;
  }
  showLoginPopup() {
    this.eventEmitterService.onShowLoginPopup();
  }
  changeDate(e) {
    const date = `${this.apiRequestParams[this.i].datepicker.year}-${this.apiRequestParams[this.i].datepicker.month
      }-${this.apiRequestParams[this.i].datepicker.day}`;
    this.apiRequestParams[this.i].pickupDate = date;
  }
  dateChanged() {
    try {
      const date = `${this.apiRequestParams[this.i].datepicker.year}-${this.apiRequestParams[this.i].datepicker.month
        }-${this.apiRequestParams[this.i].datepicker.day}`;
      this.apiRequestParams[this.i].pickupDate = date;
      return date;
    } catch (e) {
      console.log(e)
    }

  }
  calculateRow(i) {
    if (isPlatformBrowser(this.platformId)) {
      if (localStorage.getItem('loggedin') == '1') {
        const date = `${this.apiRequestParams[this.i].datepicker.year}-${this.apiRequestParams[this.i].datepicker.month
          }-${this.apiRequestParams[this.i].datepicker.day}`;
        this.apiRequestParams[this.i].pickupDate = date;
        // this.apiRequestParams[this.i].loader = true;
        this.calculateRowAllEmmitter.emit(i);
      } else {
        this.showLoginPopup();
      }
    }
  }
  updateTrucking(item: any) {
    item.error = ''
    item.successTrackingMessage = ''
 
    this.apiService.UpdateStoreTrackingNumber({
      clientJson: {
        msId: item.msId,
        orderId: item.showId,
        storeId: item.storeId,
        orderStatus: item.storeOrderStatus,
        store : this.storeName

      }
    }).subscribe({
      next: (data: any) => {
        item.statusReq = false
        if (data.errors.code === 0) {
          item.successTrackingMessage = data.data[0][0].instruction;
        } else {
          console.log(data)
          item.error = data.errors.msg;

        }

      },
      error: (error: any) => {
        item.statusReq = false
      }
    });
  }
  sendRowParcel(item, i) {

    if (isPlatformBrowser(this.platformId)) {
      if (localStorage.getItem('loggedin') == '1') {
        const date = `${this.apiRequestParams[this.i].datepicker.year}-${this.apiRequestParams[this.i].datepicker.month
          }-${this.apiRequestParams[this.i].datepicker.day}`;
        this.apiRequestParams[this.i].pickupDate = date;
        this.sendRowParcelEmmitter.emit({ item: item, i: i });
      } else {
        this.showLoginPopup();
      }
    }
  }
  public pickUpType: string = '';
  setUpPickup(item, i) {
    try {
      if (isPlatformBrowser(this.platformId)) {
        if (localStorage.getItem('loggedin') == '1') {
          const date = `${this.apiRequestParams[this.i].datepicker.year}-${this.apiRequestParams[this.i].datepicker.month
            }-${this.apiRequestParams[this.i].datepicker.day}`;
          this.apiRequestParams[this.i].pickupDate = date;
          item.pickupType = this.pickUpType;
          this.setUpPickupEmmitter.emit({
            item: item,
            i: i,
            pickUpType: this.pickUpType,
          });
        } else {
          this.showLoginPopup();
        }
      }
    } catch (e) {
      console.log(e)
    }
  }
  showInvoiceTransmitApi: boolean = false;
  showInvoiceApi: boolean = false;
  courierId: any = {}
  openInvoice(type: string = '') {
    this.courierId = { courierId: this.item.courierId }
    //this.openInvoiceEmmiter.emit(this.item.pickupId);
    this.item.pickupId = this.item.pickupId;
    this.showInvoiceTransmitApi = false;
    this.showInvoiceApi = false;
    if (
      this.item.CommercialInvoiceTransmissionTypeId == 1 &&
      type == 'transmit' &&
      this.invoice_type == 'shipping_invoice'
    ) {
      this.showInvoiceTransmitApi = true;
    }
    //console.log(this.item.CommercialInvoiceTransmissionTypeId,type,this.invoice_type,  this.showInvoiceTransmitApi)
    if (
      !this.item.labelURL &&
      type == 'invoice' &&
      this.invoice_type == 'shipping_invoice'
    ) {
      this.callLabelApi();
    } else {
      setTimeout(
        () => {

          this.showInvoice = true;
          this.cdref.detectChanges();
        },
        250,
        this
      );
    }



    // console.log('jkhk',this.item.CommercialInvoiceTransmissionTypeId);
  }

  showInvoice = false;
  showInvoiceFunc(pickUpId) {
    this.item.pickupId = pickUpId;
    setTimeout(
      () => {
        this.showInvoice = true;
      },
      250,
      this
    );
  }
  isOpen: boolean = false;
  popoverTitle: string = '';
  popoverMessage: string = '';
  confirmClicked: boolean = false;
  cancelClicked: boolean = false;
  isCallingLabel: boolean = false;
  callLabelApi() {
    const executeObject: any = {
      clientJson: {
        pickupId: this.item.pickupId,
        step: '1',
      },
    };
    this.apiService
      .executeGetLabelByPickupId(executeObject)
      .subscribe((res: any) => {
        if (res.errors.code === 0) {
          if (res.data[0][0].labelURL) {
            this.refereshRow()
            window.open(res.data[0][0].labelURL, '_blank');
          } else {
            if (res.data[0][0].labelURL) {
              window.open(res.data[0][0].labelURL, '_blank');
            } else {
              this.isOpen = true;
              this.translate_service
                .get('common.invoice.labelBlankPopupMessage')
                .subscribe((translatedString) => {
                  this.popoverTitle = translatedString;
                });
              this.translate_service
                .get('common.invoice.confirmlBlankMassage')
                .subscribe((translatedString) => {
                  this.popoverMessage = translatedString;
                });
            }
          }
        } else {
          this.eventEmitterService.onErrorEmit(res.errors.msg);
        }
      });
  }
  conitnueBtnText: string = 'Continue without Transmit';
  cancelBtnText: string = '';
  labelError: string = '';
  confirmBoxText() {
    this.translate_service
      .get('home.ord.Continue without Transmit')
      .subscribe((translatedString) => {
        this.conitnueBtnText = translatedString;
      });
    this.translate_service
      .get('home.ord.Cancel')
      .subscribe((translatedString) => {
        this.cancelBtnText = translatedString;
        //console.log(this.cancelBtnText)
      });
  }
  continueTransmit() {
    const executeObject: any = {
      clientJson: {
        pickupId: this.item.pickupId,
        step: '2',

      },
    };
    this.labelError = '';
    this.apiService
      .executeGetLabelByPickupId(executeObject)
      .subscribe((res: any) => {
        if (res.errors.code === 0) {
          window.open(res.data[0][0].labelURL, '_blank');
          this.refereshRow()
        } else {
          this.labelError = res.errors.msg;
        }
      });
  }
  refereshRow() {
    const actionRequest = {
      action: this.historyReq,
      excelGroupId: this.item.excelGroupId,
      msIds: this.item.msId,
      storeId: this.item.storeId,
    };
    console.log(this.item);
    this.apiService
      .executeRequest(actionRequest)
      .subscribe((response: any) => {
        console.log(response)
        if (response.errors.code === 0) {
          console.log(response.data[0])
          this.refereshRowEmit.emit(response.data[0])
        }
      });

  }
  quickOrder(i: any) {
    if (isPlatformBrowser(this.platformId)) {
      if (localStorage.getItem('loggedin') == '1') {
        const date = `${this.apiRequestParams[this.i].datepicker.year}-${this.apiRequestParams[this.i].datepicker.month
          }-${this.apiRequestParams[this.i].datepicker.day}`;
        this.apiRequestParams[this.i].pickupDate = date;
        this.apiRequestParams[this.i].loader = true;
        this.quickOrderEmit.emit({ item: this.item, i: i });
      } else {
        this.showLoginPopup();
      }
    }
  }
}

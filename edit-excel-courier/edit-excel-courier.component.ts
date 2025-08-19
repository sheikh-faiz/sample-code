import { ApiService } from 'src/app/services/api.service';
import { isPlatformBrowser } from '@angular/common';
import { environment } from './../../../../environments/environment';
import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  PLATFORM_ID,
} from '@angular/core';
import { EventEmitterService } from 'src/app/services/event-emitter.service';
import { Subject, takeUntil } from 'rxjs';
import { ValidationService } from 'src/app/services/bulkordervalidator.service';

@Component({
  selector: 'app-edit-excel-courier',
  templateUrl: './edit-excel-courier.component.html',
  styleUrls: ['./edit-excel-courier.component.scss'],
})
export class EditExcelCourierComponent implements OnInit, OnDestroy {
  @Input() set _item(val) {
    this.item = val;
        if (this.item.rates && this.item.rates.data) {
      this.item.rates.data?.sort(
        (a, b) => a.totalPrice_NIS - b.totalPrice_NIS
      );
      //console.log('gggg',this.item.msId, this.item.rates)
      this.item.rates.data.forEach((element, o) => {
        if (this.apiRequestParams) {
          this.getDefaultTime(element, o);
          element.listTime = this.generateTime(element)
        }
      });
    }

  };
  @Input() i!: any;
  @Input() selectedCurrency!: any;
  @Input() apiRequestParams!: any;
  @Input() showChargeService!: any;
  @Input() couponObj: any = { coupon: '', showCoupon: true };
  @Input() source: string = '';
  @Input() isQuickOrder: boolean = false;
  courierId: any;
  @Input() set globalCoupon(val) {
    if (val && val != '') {
      this.parentCoupon = val;

    } else if (this.isVerified) {
      this.parentCoupon = this.item.clientJson.ShipDetails.coupon
    }
  }
  @Input() set choosenService(val) {
    this.courierId = val
    this.choosenServiceRate();
  }
  updateval: any;
  parentCoupon: any;
  choosenTime: any = [];
  courierUniqueList: any = [];
  item: any;
  isVerified: boolean = false
  @Output() calculateRowEmmitter = new EventEmitter();
  @Output() sendRowParcelEmmitter = new EventEmitter();
  @Output() setUpPickupEmmitter = new EventEmitter();
  @Output() chooseServiceEmmiter = new EventEmitter();
  @Output() calculateRowAllEmmitter = new EventEmitter();
  @Output() openEditPop = new EventEmitter();
  assetUrl = environment.assetsUrl;
  private unsubscribe$: Subject<any> = new Subject<any>();
  constructor(
    @Inject(PLATFORM_ID) private platformId: any,
    private apiService: ApiService,
    private cdref: ChangeDetectorRef,
    public eventEmitterService: EventEmitterService,
    public validator: ValidationService
  ) {
    this.eventEmitterService.onUpdateCoupon
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((e) => {
        if (e != '' && this.parentCoupon == '') {
          this.parentCoupon = e;
        }
      });
    eventEmitterService.courierEnum.subscribe((e) => {
      this.courierUniqueList = e;
    });
  }
  ngOnDestroy(): void {
    this.unsubscribe$.next(null);
    this.unsubscribe$.complete();
  }
 
  ngOnInit(): void {
    // console.log('oooooo',this.item) 
    this.choosenServiceRate();
    if (this.item.rates && this.item.rates.data) {
      this.item.rates.data.forEach((element, o) => {
        this.getDefaultTime(element, o);
        element.listTime = this.generateTime(element)
      });
    }
    this.cdref.detectChanges()
  }
  choosenServiceRate() {
    try {
      this.item.rates =
        typeof this.item.rates == 'string'
          ? JSON.parse(this.item.rates)
          : this.item.rates;
      this.item.rates.data?.sort((a, b) => a.totalPrice_USD - b.totalPrice_USD);
      const r = this.item.rates?.data?.find((e: any) => e.courierId == this.courierId)
      this.item.clientJson.ShipDetails = { ...this.item.clientJson.ShipDetails, ...r }
      this.updateval = Math.random()
    } catch (e) { }
  }
  getCourierNameById(id) {
    if (isPlatformBrowser(this.platformId)) {
      const courierList = JSON.parse(localStorage.getItem('courierUniqueList'));
      const courier = courierList.find((r) => {
        return r.courierId == id;
      });
      //  console.log(id,courierList, courier)

      return courier?.originalName;
    }
  }
  getCourierInfoById(id) {
    if (isPlatformBrowser(this.platformId)) {
      //console.log('parent', id, this.courierUniqueList)
      try {
        const courierList = this.courierUniqueList;
        const courier = courierList.find((r) => {
          return r.courierId == id;
        });
        //console.log(courier)
        if (courier) {
          if (courier.parent === 'DHL') {
            courier.logo = 'ship.png';
          }
        }
        const parent = courier?.parent
          ? courier?.parent.indexOf('UPS') > -1
            ? 'ups'
            : courier.parent.toLowerCase()
          : '';
        // console.log('iyiuioiu',parent)

        return 'small_' + parent + '.png';
      } catch (e) {
        console.log(e)
      }
    }
  }

  getDefaultTime(rate, i) {
    const u = this.generateTime(rate);

    const pickupStartTimeRange = this.item.pickupStartTimeRange
      ? this.item.pickupStartTimeRange.split(':')[0]
      : '';
    u.forEach((e) => {
      const y = e.startTime.split(':')[0];
      if (y == pickupStartTimeRange) {
        this.choosenTime[i] = `${e.startTime} - ${e.endTime}`;
      }
    });
    // console.log('jj====',this.apiRequestParams,this.i);
    if (
      this.apiRequestParams[this.i]?.choosenTimeIndex == undefined ||
      this.apiRequestParams[this.i].choosenTimeIndex == '' ||
      !this.apiRequestParams[this.i].courierIds.includes(rate.courierId)
    ) {
      if (u[0] != undefined) {
        //this.choosenTime[i] = `${u[0].startTime}-${u[0].endTime}`;
      }
    }
    //
  }
  isAllDay: boolean = false
  generateTime(responseData) {

    let pickupArray = [];
    try {
      if (responseData.errMsg == null || responseData.errMsg == '') {
        const divideHR = responseData.divideHR;
        const start = responseData.pickupStartTimeRange?.split(':')[0];
        const end = responseData.pickupEndTimeRange?.split(':')[0];
        const diffTime = Number(end) - Number(start);
        if (diffTime > divideHR) {
          this.isAllDay = true;
        }
        if (responseData.pickupTimes == undefined ||
          responseData.pickupTimes == '' ||
          responseData.pickupTimes == 'res.pickupTimes') {
          const start = responseData.pickupStartTimeRange?.split(':')[0];
          const end = responseData.pickupEndTimeRange?.split(':')[0];
          let numberOfPeriods = (Number(end) - Number(start)) / 3;
          numberOfPeriods = parseInt(String(numberOfPeriods));
          let extendLastPeriod = false;
          if (numberOfPeriods % 2 !== 0) {
            extendLastPeriod = true;
          }
          for (let x = 0; x < numberOfPeriods; x++) {
            let from = Number(start) + x * Number(divideHR);
            let to = from + Number(divideHR);
            if (extendLastPeriod && x === numberOfPeriods - 1) {
              // to++;
            }
            to = to > 24 ? 24 : to;
            // console.log('pp00pp',from)
            from = to > end ? end - divideHR : from;
            // console.log('cc00cc',from)

            to = to > end ? end : to;
            if (from) {
              let r = {
                startTime: ('0' + from).slice(-2) + ':00',
                endTime: to + ':00',
              };
              pickupArray.push(r);

            }
            // console.log('pppp666---',from,start,x, Number(divideHR),Number(start) + x * Number(divideHR), this.pickUpTimesArray);
          }
          if (this.isAllDay && start) {
                        pickupArray.push({
              startTime: `${start}:00`,
              endTime: `${end}:00`,
            });
          }
        } else {
          if (responseData.pickupTimes != undefined) {
            pickupArray = [];

            const pickuptime = responseData.pickupTimes;
            pickuptime.forEach((element, i) => {
              if (i == 0) {
                //  this.pickUpTimeSelected =
                element.FromTime + ' - ' + element.ToTime;
              }
              pickupArray.push({
                startTime: element.FromTime,
                endTime: element.ToTime,
              });
            });
           // console.log('888',this.apiRequestParams,this.i);
            if (pickupArray[0] && this.apiRequestParams && this.apiRequestParams[this.i]) {
              // this.apiRequestParams[this.i].pickupTime = pickupArray[0].startTime + '-' + pickupArray[0].endTime;
              this.apiRequestParams[this.i].pickupTime = pickupArray[0].startTime;
                         }
          } else {
          }
        }
      }
    } catch (e) {
      console.log(e)
    }
    return pickupArray;
  }

  chooseServiceRates(rate, i, item, e) {
    // this.apiRequestParams[this.i].pickupTime = rate.listTime[0].startTime + '-' + rate.listTime[0].endTime;
    this.apiRequestParams[this.i].pickupTime = rate.listTime[0].startTime;
    console.log(this.apiRequestParams[this.i].pickupTime)
    this.chooseService(rate.courierId, i, item, e)
  }
  chooseService(courierId, i, item, e) {

    const d: any = { courierId: courierId, i: i, item: item, event: e, time: this.choosenTime[i] };
    item.choosenService = courierId;
    this.item.clientJson.ShipDetails.courierId = courierId;
    this.chooseServiceEmmiter.emit(d);
    console.log(this.item.clientJson.ShipDetails.courierId,item, e.target.checked, d);
    if (e.target.checked) {
    } else {
    }
  }
  chooseServiceRow(d) {
    d.item.choosenService = d.courierId;
    this.chooseServiceEmmiter.emit(d);
    // console.log(item, e.target.checked, d);
    if (d.e.target.checked) {
    } else {
    }
  }
  chooseTime(j) {
    // this.choosenTime[j] = `${item.startTime} - ${item.endTime}`;
  }
  onSelectedChange(e, j) {
    // console.log(e);
    this.choosenTime[j] = e;
    const y = this.choosenTime[j].split('-');
    this.apiRequestParams[this.i].pickupTime = y[0];
    // this.apiRequestParams[this.i].pickupTime = this.choosenTime[j];
    console.log(this.choosenTime,j,e, this.apiRequestParams[this.i].pickupTime)
      }
  calculateRow(courierId) {
    // console.log(courierId);
    this.calculateRowEmmitter.emit(courierId);
  }
  sendRowParcel(item, i) {
    console.log(item);
    this.sendRowParcelEmmitter.emit({ item: item, i: i });
  }
  setUpPickup(item, i) {
    this.setUpPickupEmmitter.emit({ item: item, i: i });
  }
  sendOrder(item, i) {
    item.orderType = 'resetOrder';
    this.setUpPickupEmmitter.emit({ item: item, i: i });
  }
  errorMessage: string = '';
  message: string = '';
  insuranceChecker() {
    if (
      this.item.clientJson.ShipDetails.insuranceAmount == '' ||
      this.item.clientJson.ShipDetails.insuranceAmount == null
    ) {
      this.item.clientJson.ShipDetails.insuranceAmount = 0;
    }
  }
  showLoginPopup() {
    this.eventEmitterService.onShowLoginPopup();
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
  calculateRowAllEmit(e: any, isShowAll = false) {
    if (isPlatformBrowser(this.platformId)) {
      if (localStorage.getItem('loggedin') != '1') {
        this.showLoginPopup();
        return
      }
    }
    // save api
    try {
      this.errorMessage = '';
      this.message = '';
      const val = this.item.clientJson.ShipDetails.Packages;
      //console.log('hgtg   ',this.apiRequestParams[this.i].pickupDate)
      this.item.clientJson.ShipDetails.isSelected = 1;
      if(this.item.tempChoosenService){
        this.item.clientJson.ShipDetails.courierId = this.item.tempChoosenService
      }
      this.item.tempChoosenService = null;
      if(isShowAll){
        this.item.clientJson.ShipDetails.courierId = 0;
        
      }
      console.log(this.item.clientJson.ShipDetails.courierId, isShowAll)
      this.item.clientJson.ShipDetails.pickupDate = this.apiRequestParams[this.i].pickupDate
      if (this.item.clientJson.ShipDetails.Recipient.city == '') {
        this.item.clientJson.ShipDetails.Recipient.isCountryOnly = true;
      }
      if (this.item.clientJson.ShipDetails.Shipper.city == '') {
        this.item.clientJson.ShipDetails.Shipper.isCountryOnly = true;
      }
      this.insuranceChecker();
      const req = this.item.clientJson;
      req.ShipDetails.currency = this.selectedCurrency.code
      if (!req.ShipDetails.EstimatedDeliveryDate) {
        req.ShipDetails.EstimatedDeliveryDate = {};
      }

      //console.log(this.apiRequestParams, this.i);
      req.ShipDetails.EstimatedDeliveryDate.pickupTime =
        this.apiRequestParams[this.i].pickupTime;
      const shipperValidator = this.validator.validateObject(this.item.clientJson.ShipDetails.Shipper);
      const recieptValidator = this.validator.validateObject(this.item.clientJson.ShipDetails.Recipient);
      const { customValue, packageError } = this.parcelValidation(this.item.clientJson.ShipDetails.Packages);
      console.log(shipperValidator, recieptValidator, customValue, packageError)

      if ((shipperValidator.isError || recieptValidator.isError || customValue || packageError) && this.source == 'store') {
        this.openEditPop.emit({ i: this.i })
        return
      }
      this.apiRequestParams[this.i].loader = true;
      let actionRequest;
      const storeId = this.item.storeId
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
        console.log( 'pp',req)
        this.calculateRowAllEmmitter.emit(e);
        return
      } else if (this.source == 'multishipment') {
        req.ShipDetails.isSelected = 1;
        actionRequest = {
          action: 'SaveMultipleShipmentsChanges',
          clientJson: { ...req },
          groupId: this.item.groupId,
          msId: this.item.msId,
        };
      } else {
        actionRequest = {
          action: 'SaveExcelChanges',
          excelGroupId: this.item.excelGroupId,
          msId: this.item.msId,
          clientJson: { ...req },
        };
      }
      this.parentCoupon = this.item.clientJson.ShipDetails.coupon
      //console.log(this.parentCoupon)
      this.isVerified = true
      this.apiService
        .executeRequest(actionRequest)
        .subscribe((response: any) => {
          this.apiRequestParams[this.i].loader = true;
          if (response.errors.code == 0) {
            // console.log('jh000---');
            try {
              const data = response.data[0][0];
              data.clientJson = JSON.parse(data.clientJson);
              try {
                data.rates = JSON.parse(data.rates);
                data.rates =
                  typeof data.rates == 'string'
                    ? JSON.parse(data.rates)
                    : data.rates;
                if (data.rates) {
                  data.rates.data?.sort(
                    (a, b) => a.totalPrice_EUR - b.totalPrice_EUR
                  );
                }

              } catch (e) {
                console.log('jhhhhh', e);
                //data.rates = null
              }

              this.item = data;
              this.item.storeId = storeId
              console.log(this.item.storeId)
              this.message = 'Save Successfully';
              //this.excelRowUpdated.emit();
            } catch (e) {
              console.log(e)
            }
            this.calculateRowAllEmmitter.emit(e);
            // console.log('jh000---');
            this.cdref.detectChanges();
          } else {
            console.log('sfsf')
            try {
              this.apiRequestParams[this.i].loader = false;
              this.errorMessage = response.errors.msg;
              console.log(this.errorMessage);
            } catch (e) {
              console.log(e);
            }

            // this.cdref.detectChanges();
          }
        });
    } catch (e) {
      console.log(e);
    }
    // end seve api
  }
  isServiceOpen: boolean = true
  toggleService() {
    this.isServiceOpen = !this.isServiceOpen
  }
}

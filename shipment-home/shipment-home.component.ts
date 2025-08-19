import { environment } from './../../../../environments/environment';
import {
  Component,
  HostListener,
  Inject,
  Input,
  OnInit,
  PLATFORM_ID,
  ViewChild,
  Output,
  EventEmitter,
  ChangeDetectorRef,
} from '@angular/core';
import { EventEmitterService } from '../../../services/event-emitter.service';
import { TranslateService } from '@ngx-translate/core';
import { TranslateEmitterService } from '../../../services/translateemitter.service';
import { isPlatformBrowser } from '@angular/common';
import { ApiService } from 'src/app/services/api.service';
import { WindowService } from 'src/app/services/window.service';
import { Router, ActivatedRoute, ParamMap } from '@angular/router';
import { LocalizeRouterService } from '@gilsdav/ngx-translate-router';
import { FunctionsService } from '../../../services/functions.service';

import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { CacheService } from 'src/app/services/cache.service';
@Component({
  selector: 'app-shipment-home',
  templateUrl: './shipment-home.component.html',
  styleUrls: ['./shipment-home.component.scss'],
})
export class ShipmentHomeComponent implements OnInit {
  isBrowser!: boolean;
  columns: any = [
    { prop: 'Destinations', name: 'Destinations' },
    { prop: 'Items', name: 'Items' },
    { prop: 'Weight', name: 'Weight' },
  ];
  assetUrl = environment.assetsUrl;
  rows: any = [];
  reorderable: boolean = true;
  searchtext: string = '';
  model: any = { year: null, month: null, day: null };
  model1: any = { year: null, month: null, day: null };
  height: number = 120;
  showSection: boolean = true;
  isIncompleteOrders: boolean = false;
  @Output() hidePopup = new EventEmitter();
  public brand: string = '';
  public text!: string;
  isIframe: boolean = false;
  @Input() width!: number;
  @Input() dynamicClass!: string;
  @ViewChild('myTable') table!: any;
  @ViewChild('myOrderEle') myOrderEle!: any;
  @HostListener('window:resize', ['$event'])
  temp: any[] = [];
  loading: boolean = false;
  public orderType: string = 'success';
  windowSize!: number;
  show!: boolean;

  isShowSearchHistory: boolean = false;
  public enumsReceived: boolean = false;
  loadingOrder: boolean = false;
  expanded: boolean = false;
  public courierUniqueList: any;
  public allEnums!: any;
  public selectedCurrencyObject: any = {
    code: '',
    currencyId: 0,
    rate: 0,
    symbol: '',
  };
  public selectedCourier!: any;
  public trackingNumberModel!: any;
  public currencyDropDown: boolean = false;
  public mobileMenuState: boolean = false;
  public historyPopup: boolean = false;
  public mobileSidebar: boolean = false;
  public envDropDownModel!: any;
  public hideConnectionDropdown: boolean = true;
  private unsubscribe$: Subject<any> = new Subject<any>();
  uniqueCurrency: any[] = [];
  public pics: any = 1;
  public showReceiptPopup: boolean = true;
  public showInvoice: boolean = false;
  isloadUserSearch: boolean = true;
  constructor(
    private eventEmitterService: EventEmitterService,
    private localize: LocalizeRouterService,
    private route: Router,
    public translate: TranslateService,
    public translateService: TranslateEmitterService,
    private apiService: ApiService,
    private windwow_service: WindowService,
    private functionsService: FunctionsService,
    private cdref: ChangeDetectorRef,
    private cacheService: CacheService,
    @Inject(PLATFORM_ID) private platformId: any
  ) {
    // console.log('pooooooooooooooo');
    this.translateService.detectChangeEvent();
    this.trigger();
    const host = window.location.host.split('.');
    this.isIframe = eventEmitterService.inIframe();
    if (isPlatformBrowser(this.platformId)) {
      this.courierUniqueList =
        JSON.parse(localStorage.getItem('courierUniqueList')) || [];
      this.isBrowser = true;
    }
    const date = new Date();
    this.model1 = {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
    const newDate = new Date(date.setMonth(date.getMonth() - 1));
    this.model = {
      year: newDate.getFullYear(),
      month: newDate.getMonth() + 1,
      day: newDate.getDate(),
    };

    if (isPlatformBrowser(this.platformId)) {
      this.isBrowser = true;
    }
    const choosenLang = this.translateService.currentLang();
    if (choosenLang == 'he') {
      document.querySelector('body')?.setAttribute('dir', 'rtl');

      this.pics = 3;
    } else if (choosenLang == 'es') {
      document.querySelector('body')?.setAttribute('dir', 'ltr');

      this.pics = 1;
    } else if (choosenLang == 'en') {
      document.querySelector('body')?.setAttribute('dir', 'rtl');

      this.pics = 2;
    }

    eventEmitterService.subsSendAllEnumsVar =
      eventEmitterService.invokeSendAllEnums
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((enums) => {
          this.allEnums = enums;
          const couriers = enums.data[0];
          this.selectedCourier = couriers[0];
          this.courierUniqueList =
            this.courierUniqueList == null ? [] : this.courierUniqueList;
          //console.log(enums)
          couriers.forEach((item) => {
            let duplicated = false;
            this.courierUniqueList.forEach((itemInner) => {
              if (
                item.parent &&
                item.parent
                  .toLowerCase()
                  .search(itemInner.parent.toLowerCase()) === 0
              ) {
                duplicated = true;
              }
            });
            if (!duplicated) {
              this.courierUniqueList.push(item);
            }
          });
          if (this.courierUniqueList) {
            this.courierUniqueList.forEach((element) => {
              const c = this.uniqueCurrency.filter((e) => {
                return e.parent === element.parent;
              });
              if (c.length == 0) {
                this.uniqueCurrency.push(element);
              }
            });
          }
        });

    this.trigger();
    eventEmitterService.subsLoggedInVar =
      eventEmitterService.invokeLoggedIn.subscribe((email: string) => {
        this.temp = [];
        this.rows = [];
      });
    eventEmitterService.subShowOrderPopupVar =
      eventEmitterService.invokeShowOrderPopup.subscribe(() => {});
    eventEmitterService.subsLogoutVar =
      eventEmitterService.invokeLogout.subscribe(() => {
        this.temp = [];
        this.rows = [];
      });
    eventEmitterService.subsOnCloseReceiptPopupState =
      eventEmitterService.invokeCloseReceiptPopup.subscribe(() => {
        this.showReceiptPopup = false;
      });
    eventEmitterService.subsCloseInvoiceVar =
      eventEmitterService.invokeCloseInvoice.subscribe(() => {
        this.showInvoice = false;
      });

    eventEmitterService.subsSendCurrencyEnumsVar =
      eventEmitterService.invokeSendCurrencyEnums
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((enums: string) => {
          this.enums = enums;
          this.enumsReceived = true;
        });
    this.eventEmitterService.currencyEnums
      ?.pipe(takeUntil(this.unsubscribe$))
      .subscribe((e: any[]) => {
        this.enums = e;
      });
  }
  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cacheService.loadEnums(
        'enumsDataTimeStamp',
        'enumsData',
        { action: 'LoadEnums' },
        5000, // 10 min = 600k
        4
      );
      // this.cacheService.loadEnums(
      //   'enumsDataTimeStamp',
      //   'enumsData',
      //   { action: 'LoadEnums' },
      //   5000, // 10 min = 600k
      //   1
      // );
    }
    this.gridSizeChange();
    this.translateService.localeEvent.subscribe((locale) => {
      this.translate.use(locale);
    });
    const location = window.location.pathname.split('/')[3];
    if (location == 'shipment-home') {
      this.isShowSearchHistory = true;
    } else {
      this.isShowSearchHistory = false;
    }
    this.loadUserSearch();
  }

  ngAfterContentChecked() {
    this.gridSizeChange();
    this.cdref.detectChanges();
  }

  toggleExpandRow(row) {
    if (row.type == 'click' && this.windowSize < 1330) {
      this.table.rowDetail.toggleExpandRow(row.row);
    }
  }

  toggleExpandRow1(row, expanded) {
    if (!expanded) {
      this.toggleExpandSmallRow(row);
    } else {
      this.table.rowDetail.toggleExpandRow(row);
    }
  }
  toggleExpandSmallRow(row) {
    if (isPlatformBrowser(this.platformId)) {
      const actionObjectHistory = {
        action: 'GetTrackingDetails',
        pickupId: row.pickupId,
        userId: localStorage.getItem('userId'),
      };

      this.apiService
        .executeRequest(actionObjectHistory)
        .subscribe((response: any) => {
          if (response.errors.code === 0) {
            row.more_weight_info = response.data[0];
            row.more_weight_summary = response.data[1];
            this.table.rowDetail.toggleExpandRow(row);
          }
        });
    }
  }

  loadUserSearch() {
    this.isloadUserSearch = true;
    this.isIncompleteOrders = false;
    this.rows = [];
    this.temp = [];
    this.loading = true;
    const objectLoadUserSearch = {
      action: 'LoadUserSearch',
    };

    this.apiService
      .executeLoadUserSerach(objectLoadUserSearch)
      .subscribe((response: any) => {
        this.loading = false;
        if (response.errors.code === 0) {
          let apires =
            typeof response.data[0] !== 'undefined' ? response.data[0] : [];
          let rows = [];
          apires.forEach((data) => {
            let req = JSON.parse(data.request);
            rows.push(req);
          });
          this.rows = rows;
          this.temp = this.rows; //[...apires];
        } else {
          this.loading = false;
        }
        this.eventEmitterService.resizeWindowPopup();
      });
  }

  searchFirstMatch(text) {
    if (this.searchtext !== '') {
      const index = text.toString().indexOf(this.searchtext);
      if (index !== -1) {
        if (index === 0) {
          return this.searchtext;
        } else {
          return text
            .toString()
            .substring(0, text.toString().indexOf(this.searchtext));
        }
      } else {
        return text;
      }
    } else {
      return text;
    }
  }
  searchMiddleText(text) {
    if (this.searchtext !== '') {
      const index = text.toString().indexOf(this.searchtext);
      if (index !== -1) {
        if (index !== 0 && index + 1 !== this.searchtext.length) {
          return this.searchtext;
        } else {
          if (index == 0) {
            return text.toString().slice(this.searchtext.length);
          }
        }
      } else {
        return '';
      }
    }
  }
  searchEndText(text) {
    if (this.searchtext !== '') {
      const index = text.toString().indexOf(this.searchtext);
      if (index !== -1) {
        if (index + 1 === this.searchtext.length && index != 0) {
          return this.searchtext;
        } else {
          if (index != 0) {
            if (index !== 0 && index + 1 !== this.searchtext.length) {
              const newindex1 = index + this.searchtext.length;
              const newindex2 = text.length - newindex1;
              return text.toString().slice(newindex1);
            } else {
              return text.toString().substring(0, this.searchtext.length);
            }
          }
        }
      } else {
        return '';
      }
    }
  }
  searchMatchClass(text, type) {
    if (this.searchtext !== '') {
      const index = text.toString().indexOf(this.searchtext);
      if (type === 'end') {
        if (index + 1 === this.searchtext.length) {
          return true;
        }
      }
      if (type === 'middle') {
        if (index !== 0 && index + 1 !== this.searchtext.length) {
          return true;
        }
      }
      if (type === 'first') {
        if (index === 0) {
          return true;
        }
      }
    }
  }

  getTotalPackageItems(row) {
    if (row.Packages) {
      return row.Packages.reduce(
        (accumulator, current) =>
          parseInt(accumulator) + parseInt(current.quantity),
        0
      );
    } else {
      return 0;
    }
  }
  getTotalPackageWeight(row) {
    if (row.Packages) {
      return (
        row.Packages.reduce(
          (accumulator, current) =>
            parseInt(accumulator) + parseInt(current.weight),
          0
        ) + row.unitOfMeasurement?.toUpperCase().split('_')[1]
      );
    } else {
      return 0;
    }
  }

  search(index) {
    let requestObject = this.rows[index];

    const unitsArray = [];
    const unitsOfMeasurement = requestObject.unitOfMeasurement.split('_');
    requestObject.Packages.forEach((packageItem) => {
      unitsArray.push([
        unitsOfMeasurement[0],
        unitsOfMeasurement[1],
        packageItem.quantity,
        packageItem.weight,
        packageItem.height,
        packageItem.length,
        packageItem.width,
      ]);
    });

    const queryParams = {
      fromCountry: requestObject.Shipper.country,
      fromState: requestObject.Shipper.state,
      fromCity: requestObject.Shipper.city,
      fromManualCity: requestObject.Shipper.city,
      fromStreet: requestObject.Shipper.street,
      fromPostalCode: requestObject.Shipper.PostalCode,
      fromHouseNumber: requestObject.Shipper.houseNumber,
      toCountry: requestObject.Recipient.country,
      toState: requestObject.Recipient.state,
      toCity: requestObject.Recipient.city,
      toStreet: requestObject.Recipient.street,
      tohouseNumber: requestObject.Recipient.houseNumber,
      toManualCity: requestObject.Recipient.city,
      toPostalCode: requestObject.Recipient.PostalCode,
      unitsValuesArray: unitsArray,
      fromMode: requestObject.fromMode ?? 'manual',
      toMode: requestObject.toMode ?? 'manual',
      fromCountryName: requestObject.Shipper.country,
      toCountryName: requestObject.Recipient.country,
      isEditSelection: true,
      shipmentType: 1,
      fromFormattedAddress:
        requestObject.Shipper.city + ', ' + requestObject.Shipper.country,
      toFormattedAddress:
        requestObject.Recipient.city + ', ' + requestObject.Recipient.country,
    };

    let translatedPath: any = this.localize.translateRoute(
      '/shipment/account-compare'
    );
    this.route.navigate([translatedPath], {
      queryParams,
    });
  }

  fetchOrder(actionType) {
    this.isIncompleteOrders = true;
    this.isloadUserSearch = false;
    this.rows = [];
    this.temp = [];
    this.loading = true;
    this.orderType = actionType;
    let startTime = '';
    let endTime = '';
    if (
      this.model != null &&
      this.model.year != null &&
      this.model.month != null &&
      this.model.day != null
    ) {
      startTime = `${this.model.year}-${this.model.month}-${this.model.day}`;
    }
    if (
      this.model1 != null &&
      this.model1.year != null &&
      this.model1.month != null &&
      this.model1.day != null
    ) {
      endTime = `${this.model1.year}-${this.model1.month}-${this.model1.day}`;
    }
    const actionObjectHistory = {
      action: 'ShipmentHistory',
      actionType,
      startTime: startTime,
      endTime: endTime,
    };

    this.apiService
      .executeRequest(actionObjectHistory)
      .subscribe((response: any) => {
        this.loading = false;
        if (response.errors.code === 0) {
          const apires =
            typeof response.data[0] !== 'undefined' ? response.data[0] : [];
          this.rows = apires;
          this.temp = [...apires];
          this.rows.forEach(
            (item) => (item.shipClientJson = JSON.parse(item.shipClientJson))
          );
        } else {
          if (response.errors.code === 17) {
            this.eventEmitterService.onErrorEmit(response.errors.msg);
            this.functionsService.logout();
          }
          this.loading = false;
        }
        this.eventEmitterService.resizeWindowPopup();
      });
  }
  manageWeightText(weightToChargeAfterPickup, unit) {
    return weightToChargeAfterPickup
      ? weightToChargeAfterPickup + unit
      : 'unknown';
  }
  getCurrencySymbol(currency) {
    const t = this.enums.find((r) => r.code == currency);
    return t?.symbol;
  }
  completeOrder(pickUpId) {
    const queryParams = {
      pickupId: pickUpId,
    };
    const translatedPath: any = this.localize.translateRoute(
      '/shipping-details/pickup'
    );
    this.route.navigate([translatedPath], {
      queryParams,
    });
    this.hidePopup.emit();
    this.eventEmitterService.onHideOrderPopup();
  }

  courierWeight(courierWeight, courierDimWeigh) {
    return courierDimWeigh > courierWeight ? courierDimWeigh : courierWeight;
  }
  @HostListener('window:resize', ['$event'])
  sizeChange(event) {
    this.gridSizeChange();
  }
  destinationWidth: any = 400;
  public enums!: any;
  gridSizeChange() {
    this.windowSize = this.windwow_service.innerWidth();
    this.show = this.windowSize < 1330 ? true : false;
    this.height = this.windowSize < 1330 ? 150 : 120;

    this.destinationWidth =
      this.windowSize < 1330 ? this.width : this.destinationWidth;
    if (typeof this.myOrderEle !== 'undefined') {
      this.windowSize = this.windwow_service.innerWidth();
      let tableWidth = this.myOrderEle.nativeElement.clientWidth;
      this.show = this.windowSize < 1330 ? true : false;
      this.width = tableWidth / 10.5;
      if (this.windowSize < 769 && this.windowSize > 360) {
        this.width = tableWidth / 5; //60;
      } else if (this.windowSize < 991 && this.windowSize > 768) {
        this.width = tableWidth / 5; //110;
      } else if (this.windowSize < 1330 && this.windowSize > 990) {
        this.width = tableWidth / 5; //130;
      } else if (this.windowSize < 361) {
        this.width = tableWidth / 5; //50;
      }
    }
  }

  trigger() {
    if (isPlatformBrowser(this.platformId)) {
      window.dispatchEvent(new Event('resize'));
    }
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
  courier_logos(item) {
    if (this.courierUniqueList != null) {
      const choosenService = this.courierUniqueList.filter((res) => {
        return res.courierId == item;
      });
      if (choosenService[0] != undefined) {
        return choosenService[0].logo;
      }
    }
  }
}

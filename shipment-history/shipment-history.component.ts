import { Component, OnInit, HostListener, ViewChild, PLATFORM_ID, Inject, ChangeDetectorRef } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { TranslateEmitterService } from '../../../services/translateemitter.service';
import { EventEmitterService } from '../../../services/event-emitter.service';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { WindowService } from 'src/app/services/window.service';

 
@Component({
  selector: 'app-shipment-history',
  templateUrl: './shipment-history.component.html',
  styleUrls: ['./shipment-history.component.scss']
})
export class ShipmentHistoryComponent implements OnInit {
  @ViewChild('myShipmentEle') myShipmentEle: any;
  public pics:any = 1;
  unsubscribe:Subject<any> = new Subject();
  courierUniqueList!:any;
  constructor(
    public translate: TranslateService,
    public translateService: TranslateEmitterService,
    private eventEmitterService: EventEmitterService,
    @Inject(PLATFORM_ID) private platformId: any,
    private windwow_service: WindowService,
    private cdref: ChangeDetectorRef
  ) {
    eventEmitterService.subsSendAllEnumsVar = eventEmitterService.invokeSendAllEnums
    .pipe(takeUntil(this.unsubscribe))
    .subscribe((enums) => { 
      
      const couriers = enums.data[0]; 
     
      couriers.forEach((item) => {
        let duplicated = false;
        this.courierUniqueList?.forEach((itemInner) => {
          if (
            item.parent
              .toLowerCase()
              .search(itemInner.parent.toLowerCase()) === 0
          ) {
            duplicated = true;
          }
        });
        if (!duplicated) {
          this.courierUniqueList?.push(item);
        }
      });
    });
   }

  ngOnInit(): void {
   
  //   this.translateService.localeEvent.subscribe((locale) =>
  //   this.translate.use(locale)
  // );
  }

  ngAfterViewInit(){}

  ngAfterContentChecked() {
    this.gridSizeChange();
    this.cdref.detectChanges();
  }

  windowSize!:number;
  tableWidth!: number;
  show!:boolean;
  width!: number;
  @HostListener('window:resize', ['$event'])
  sizeChange(event) {
    this.gridSizeChange();
  }

  gridSizeChange(){ 
    if (typeof this.myShipmentEle !== 'undefined') {
      
      this.windowSize = this.windwow_service.innerWidth();
      if(this.myShipmentEle){
        let tableWidth = this.myShipmentEle.nativeElement.clientWidth;
        this.show = this.windowSize < 1330 ? true : false;
        this.width = tableWidth / 10.5;
        if(this.windowSize < 1330){
          this.width = tableWidth / 5;
        }
      }
    }
  }

}

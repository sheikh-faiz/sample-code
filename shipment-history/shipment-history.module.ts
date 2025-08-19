import { NgModule, CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShipmentHistoryComponent } from './shipment-history.component';
import { MyOrderModule } from '../../my-order/my-order.module';
 
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms'; 
import { MyTranslateModule } from 'src/app/common/translate/translate.module';
@NgModule({
  declarations: [ShipmentHistoryComponent],
  imports: [
    CommonModule,
    MyOrderModule,
    TranslateModule,
    FormsModule,
    TranslateModule,
    MyTranslateModule.forChild(['common' ])

  ],
  exports: [ShipmentHistoryComponent],
  schemas:[CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA],
})
export class ShipmentHistoryModule { }

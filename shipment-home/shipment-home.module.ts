import { NgModule, CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShipmentHomeComponent } from './shipment-home.component';
import { SearchboxModule } from '../../../shared/searchbox/searchbox.module';

import { NgbDatepickerModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxDatatableModule } from '@swimlane/ngx-datatable'; 
import { TranslateModule } from '@ngx-translate/core';
@NgModule({
  declarations: [ShipmentHomeComponent],
  imports: [
    CommonModule,
    SearchboxModule,
    NgbDatepickerModule,
    NgxDatatableModule,
    NgbModule, 
    TranslateModule
  ],
  exports: [ShipmentHomeComponent],
  schemas:[CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA],
})
export class ShipmentHomeModule { }

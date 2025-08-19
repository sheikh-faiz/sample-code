import { CUSTOM_ELEMENTS_SCHEMA, NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbDatepickerModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ShippingDropdownModule } from 'src/app/components/shipping-dropdown/shipping-dropdown.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { CompareRatesModule } from '../../compare/compare-rates.module';
import { DutyTaxModule } from '../../shipping/components/duty-taxes/duty-taxes.modute';
import { EditExcelCourierModule } from '../edit-excel-courier/edit-excel-courier.module';
import { EditExceldataRowModule } from '../edit-exceldata-row/edit-exceldata-row.module';
import { ShipmentHistoryModule } from '../shipment-history/shipment-history.module';
import { ShipmentHomeModule } from '../shipment-home/shipment-home.module';
import { ShipmentToolsModule } from '../shipment-tools/shipment-tools.module';
import { UpdateExcelDataModule } from '../update-excel-data/update-excel-data.module';
import { UserFilesHistoryModule } from '../user-files-history/user-files-history.module';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { ConfirmationPopoverModule } from 'angular-confirmation-popover';
// import { AngularDraggableModule } from 'angular2-draggable';
import { CommonPopupModule } from 'src/app/components/common-popup/common-popup.module';
import { PickupCollectionTimeModule } from 'src/app/components/pickup-collection-time/pickup-collection-time.module';
import { DragDropModule } from 'src/app/shared/directives/dragdrop.module';
import { InvoiceModule } from 'src/app/shared/invoice/invoice.module';
import { ReceiptModule } from 'src/app/shared/receipt/receipt.module';
import { EditExcelCourierActionModule } from '../edit-excel-courier-action/edit-excel-courier-action.module';
import { ExcelRowModule } from '../excel-row/excel-row.module';
import { ShipErrorsModule } from '../ship-errors/ship-errors.module';
import { ShipingToolExcelComponent } from './shiping-tool-excel.component';
import { MyTranslateModule } from 'src/app/common/translate/translate.module';



@NgModule({
  declarations: [ShipingToolExcelComponent],
  imports: [
    CommonModule,
    UserFilesHistoryModule,
    EditExceldataRowModule,
    UpdateExcelDataModule,
    EditExcelCourierModule,
    EditExcelCourierActionModule,
    ReceiptModule,
    InvoiceModule,
    NgxDatatableModule,
    NgbDatepickerModule,
    NgbModule, 
    FormsModule,
    TranslateModule, 
    // AngularDraggableModule,
    CommonPopupModule,
    PickupCollectionTimeModule,
    ConfirmationPopoverModule.forRoot({
      confirmButtonType: 'danger', // set defaults here
    }),
    ShipErrorsModule ,
    DragDropModule,
    ExcelRowModule,
    MyTranslateModule.forChild(['common' ])


  ],
  exports: [ShipingToolExcelComponent],
  schemas:[CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA],
})
export class ShipingToolExcelModule { }

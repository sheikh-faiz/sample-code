import { NgModule, CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';  
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms'; 
import { ShippingDropdownModule } from '../../../components/shipping-dropdown/shipping-dropdown.module';
import { CountryListModule } from '../../../components/country-list/country-list.module';
import { NgbDatepickerModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { EditExcelCourierComponent } from './edit-excel-courier.component';
import { ShipErrorsModule } from '../ship-errors/ship-errors.module';
import { CouponModule } from 'src/app/components/coupon/coupon.module';
@NgModule({
    declarations: [EditExcelCourierComponent],
    imports: [
        CommonModule,
        TranslateModule,
        FormsModule,
        ShippingDropdownModule,
        NgxDatatableModule,
        NgbDatepickerModule,
        NgbModule,
        CountryListModule,
        ShipErrorsModule,
        CouponModule
    ],
    exports: [EditExcelCourierComponent],
    schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
})
export class EditExcelCourierModule { }

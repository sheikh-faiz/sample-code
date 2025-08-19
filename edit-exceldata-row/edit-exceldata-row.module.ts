import { NgModule, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EditExceldataRowComponent } from './edit-exceldata-row.component';

import { TranslateModule } from '@ngx-translate/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ShippingDropdownModule } from '../../../components/shipping-dropdown/shipping-dropdown.module';
import { CountryListModule } from '../../../components/country-list/country-list.module';
import { NgbDatepickerModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { EditExcelCourierActionModule } from '../edit-excel-courier-action/edit-excel-courier-action.module';
import { EditExcelCourierModule } from '../edit-excel-courier/edit-excel-courier.module';
import { GooglePlaceModule } from 'ngx-google-places-autocomplete';
import { MyContactpopupModule } from '../../my-contactpopup/my-contactpopup.module';
import { GoogleAddressSearchModule } from 'src/app/components/google-address-search/google-address-search.module';
import { RecieptDetailModule } from 'src/app/components/recieptdetail-list-popup/recieptdetail.module';
import { CommonPopupModule } from 'src/app/components/common-popup/common-popup.module';
import { ShipErrorsModule } from '../ship-errors/ship-errors.module';
import { PickupFormModule } from 'src/app/components/pickup-form/pickup-form.module';
import { CouponModule } from 'src/app/components/coupon/coupon.module';
import { PackagesDetailModule } from 'src/app/components/pickup-form/packages-detail/packages-detail.module';
import { LanguageSelectorModule } from 'src/app/components/topbar/language-selector/language-selector.module';
import { TopbarModule } from 'src/app/components/topbar/topbar.module';
import { CurrancySelectorModule } from 'src/app/components/topbar/currency-selector/currancy-selector-module';
import { PickupInsuranceModule } from '../../shipping/components/pickup-insurance/pickup-insurance.module';
@NgModule({
  declarations: [EditExceldataRowComponent],
  imports: [
    CommonModule,
    TranslateModule,
    FormsModule,
    ShippingDropdownModule,
    NgxDatatableModule,
    NgbDatepickerModule,
    NgbModule,
    CountryListModule,
    EditExcelCourierModule,
    EditExcelCourierActionModule,
    GoogleAddressSearchModule,
    MyContactpopupModule,
    GooglePlaceModule,
    RecieptDetailModule,
    CommonPopupModule,
    ShipErrorsModule,
    PickupFormModule,
    CouponModule,
    PackagesDetailModule,
    ReactiveFormsModule,
    LanguageSelectorModule,
    CurrancySelectorModule,
    PickupInsuranceModule
  ],
  exports: [EditExceldataRowComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class EditExceldataRowModule { }

import { CUSTOM_ELEMENTS_SCHEMA, NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShipmentHistoryModule } from './shipment-history/shipment-history.module';
import { ShipmentRoutes } from './shipment.routing';
import { RouterModule } from '@angular/router';
import { MyOrderModule } from '../my-order/my-order.module'; 
import { TranslateModule } from '@ngx-translate/core';
import { ShipmentHomeModule } from './shipment-home/shipment-home.module';
import { SharedModule } from '../../shared/shared.module';
import { ShipmentToolsModule } from './shipment-tools/shipment-tools.module';
import { UserFilesHistoryModule } from './user-files-history/user-files-history.module';
import { ConfirmationPopoverModule } from 'angular-confirmation-popover';
import { UpdateExcelDataModule } from './update-excel-data/update-excel-data.module';
import {FormsModule,ReactiveFormsModule} from "@angular/forms";
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { EditExceldataRowModule } from './edit-exceldata-row/edit-exceldata-row.module'; 
import { DutyTaxModule } from '../shipping/components/duty-taxes/duty-taxes.modute';
import { ShippingDropdownModule } from 'src/app/components/shipping-dropdown/shipping-dropdown.module';  
import { EditExcelCourierModule } from './edit-excel-courier/edit-excel-courier.module'; 
import { CompareRatesModule } from '../compare/compare-rates.module'; 
import { LocalizeRouterModule } from '@gilsdav/ngx-translate-router';
import { StoreListComponent } from '../my-stores/store-list/store-list/store-list.component';
import { AccountCompareRateComponent } from '../account-compare-rate/account-compare-rate.component'; 
import { MyTranslateModule } from 'src/app/common/translate/translate.module';
import { WalletsComponent } from './wallets/wallets.component';
import { CreditCardModule } from 'src/app/components/credit-card/credit-card.module';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { PaymentHistoryModule } from 'src/app/components/payment-history/payment-history.module';
import { CurrencyModule } from 'src/app/components/currency/currency.module';
import { PrepaidBoxModule } from 'src/app/components/prepaid-box/prepaid-box.module';
import { NewStoreDetailModule } from '../my-stores/new-store-detail/new-store-detail/new-store-detail.module';
import { S2dkmyaccountComponent } from './s2dkmyaccount/s2dkmyaccount.component';
import { PersonalSdkSetupModule } from '../my-stores/personal-sdk-setup/personal-sdk-setup.module';
import { ExcelServiceComponent } from './excel-service/excel-service.component';
import { PaymentsModule } from 'src/app/components/payments/payments.module';
import { DashboardShipmentLayoutComponent } from './dashboard-shipment-layout/dashboard-shipment-layout.component';
import { SidebarModule } from 'src/app/components/sidebar/sidebar.module';
 
@NgModule({
  declarations: [
    StoreListComponent,AccountCompareRateComponent, WalletsComponent, S2dkmyaccountComponent, ExcelServiceComponent,DashboardShipmentLayoutComponent
   ],
  imports: [
    CommonModule,
    RouterModule.forChild(ShipmentRoutes),

    MyOrderModule, 
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    MyTranslateModule.forChild(['common','home']),
    LocalizeRouterModule.forChild(ShipmentRoutes),
    ConfirmationPopoverModule.forRoot({
      confirmButtonType: 'danger', // set defaults here
    }),
    SharedModule,
    NgbModule,
    DutyTaxModule,
    ShippingDropdownModule,
    ShipmentHistoryModule,
    ShipmentHomeModule,
    ShipmentToolsModule,
    UserFilesHistoryModule,
    UpdateExcelDataModule,
    EditExceldataRowModule,
    EditExcelCourierModule,
    CompareRatesModule,
    CreditCardModule,
    NgxDatatableModule,
    PaymentHistoryModule,
    CurrencyModule,
    PrepaidBoxModule,
    NewStoreDetailModule,
    PersonalSdkSetupModule,
    PaymentsModule,
    SidebarModule
  ],
  schemas:[CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA],
  exports:[RouterModule],
})
export class ShipmentModule { }
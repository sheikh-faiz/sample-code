import { Routes } from '@angular/router';
import { DashboardLayoutComponent } from 'src/app/components/dashboard-layout/dashboard-layout.component';
import { AccountCompareRateComponent } from '../account-compare-rate/account-compare-rate.component';
import { MyContactComponent } from '../my-contact/my-contact.component';
import { ConnectStoreComponent } from '../my-stores/connect-store/connect-store.component'; 
import { StoreListComponent } from '../my-stores/store-list/store-list/store-list.component'; 
import { ShipmentHistoryComponent } from './shipment-history/shipment-history.component';
import { ShipmentHomeComponent } from './shipment-home/shipment-home.component';
import { ShipmentToolsComponent } from './shipment-tools/shipment-tools.component';
import { DashboardComponent } from '../dashboard/dashboard/dashboard.component';
import { WalletsComponent } from './wallets/wallets.component';
import { S2dkmyaccountComponent } from './s2dkmyaccount/s2dkmyaccount.component';
import { DashboardShipmentLayoutComponent } from './dashboard-shipment-layout/dashboard-shipment-layout.component';

export const ShipmentRoutes: Routes = [
  {
    path: '',
    component: DashboardShipmentLayoutComponent,
    runGuardsAndResolvers: 'always',
    data: {
      localizeMatcher: {
        params: {
          mapPage: shouldTranslateMap,
        },
      },
    },
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent,
      },
      {
        path: 'shipment-home',
        component: ShipmentHomeComponent,
      },
      {
        path: 'shipment-history',
        component: ShipmentHistoryComponent,
        pathMatch: 'full',
      },
      {
        path: 'shipment-tools',
        component: ShipmentToolsComponent,
        pathMatch: 'full',
      },
      {
        path: 'account-compare',
        component: AccountCompareRateComponent,
        pathMatch: 'full',
      },
      {
        path: 'my-contacts',
        component: MyContactComponent,
        pathMatch: 'full',
      },
      {
        path: 'wallets',
        component: WalletsComponent,
        pathMatch: 'full',
      },
      {
        path: 'my-stores',
        loadChildren: () =>
          import('../my-stores/my-stores.module').then(
            (m) => m.MyStoresModule
          ),
        
      },
      {
        path: 'my-stores-list',
        component: StoreListComponent,  
        pathMatch: 'full',
      },
      {
        path: 's2gsdk',
        component: S2dkmyaccountComponent,
        
        pathMatch: 'full',
      },
      {
        path: 'my-stores/connect/:slug',
        component: ConnectStoreComponent,
        
        pathMatch: 'full',
      },
      {
        path: 'credit-advice',
        loadChildren: () =>
          import('../../pages/credit-account/credit-account.module').then(
            (m) => m.CreditAccountModule
          ),
        pathMatch: 'full',
      },
      {
        path: 'my-price-list',
        loadChildren: () =>
          import('../../pages/my-pricelist/my-pricelist.module').then(
            (m) => m.MyPricelistModule
          ),
        pathMatch: 'full',
      },
     
      // TODO: make async
      // eslint-disable-next-line @typescript-eslint/promise-function-async
    ],
  },
];
export function shouldTranslateMap(param: string): string {
  if (isNaN(+param)) {
    return 'map';
  }
  return null;
}
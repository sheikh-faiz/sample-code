import { NgModule, CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';  
import { TranslateModule } from '@ngx-translate/core';
 
import { ShipErrorsComponent } from './ship-errors.component';
@NgModule({
    declarations: [ShipErrorsComponent],
    imports: [
        CommonModule,
        TranslateModule,
    ],
    exports: [ShipErrorsComponent],
    schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
})
export class ShipErrorsModule { }

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExcelRowComponent } from './excel-row/excel-row.component';
import { TranslateModule } from '@ngx-translate/core';
import { ShipErrorsModule } from '../ship-errors/ship-errors.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SpinnerModule } from 'src/app/components/spinner/spinner.module';



@NgModule({
  declarations: [ExcelRowComponent],
  imports: [
    CommonModule,
    TranslateModule,
    ShipErrorsModule,
    ReactiveFormsModule,
    FormsModule,
    SpinnerModule
  ],
  exports:[ExcelRowComponent]
})
export class ExcelRowModule { }

import { NgModule, CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UpdateExcelDataComponent } from './update-excel-data.component'; 
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms'; 
import { CountryListModule } from '../../../components/country-list/country-list.module';
@NgModule({
  declarations: [UpdateExcelDataComponent],
  imports: [
    CommonModule,
    CountryListModule, 
    TranslateModule,
    FormsModule
  ],
  exports: [UpdateExcelDataComponent],
  schemas:[CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA],
})
export class UpdateExcelDataModule { }

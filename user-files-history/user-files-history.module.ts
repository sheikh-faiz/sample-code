import { NgModule, CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserFilesHistoryComponent } from './user-files-history.component'; 
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms'; 
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmationPopoverModule } from 'angular-confirmation-popover';
@NgModule({
  declarations: [UserFilesHistoryComponent],
  imports: [
    CommonModule, 
    TranslateModule,
    FormsModule,
    ConfirmationPopoverModule,
    NgbModule
  ],
  exports: [UserFilesHistoryComponent],
  schemas:[CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA],
})
export class UserFilesHistoryModule { }

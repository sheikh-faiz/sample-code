import { environment } from './../../../../environments/environment';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-user-files-history',
  templateUrl: './user-files-history.component.html',
  styleUrls: ['./user-files-history.component.scss'],
})
export class UserFilesHistoryComponent implements OnInit {
  @Input() historyData: string[];
  @Input() hideShow: any;
  @Output() loadFileHistory = new EventEmitter();
  @Output() refreshFiles = new EventEmitter();
  @Output() openDefaultInvoice = new EventEmitter();
  @Output() removeData = new EventEmitter();
  @Input() selectId: any = '';
  @Input() loading: boolean = false;
  popoverTitle: string = 'You are about to remove this file';
  popoverMessage: string = 'Are you sure you want to continue?';
  confirmClicked: boolean = false;
  cancelClicked: boolean = false;
  isDeleting: boolean = false;
  isOpen: boolean = false;
  assetUrl = environment.assetsUrl
  constructor(private apiService: ApiService) {}

  ngOnInit(): void {}
  laodHistoryData(e) {
    this.selectId = e.id ? e.id : e.groupId;
    this.loadFileHistory.emit(e);
  }
  removeFile(event, id) {
    // console.log(id)
    // event.stopPropagation()
    this.isDeleting = true;
    this.removeData.emit(id);
  }
  test() {
    console.log('fff');
  }
}

import { ApiService } from 'src/app/services/api.service';
import { environment } from './../../../../../environments/environment';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ApiResponse } from 'src/app/models/resposne.model';
import { ChangeDetectionStrategy } from '@angular/compiler';

@Component({
  selector: 'app-excel-row',
  templateUrl: './excel-row.component.html',
  styleUrls: ['./excel-row.component.scss'], 

})
export class ExcelRowComponent implements OnInit {
  @Input() item!: any;
  @Input() showExtra: boolean = true;
  @Input() i: string = "";
  @Input() source: string = "";
  @Input() hide_completed: string;
  @Input() isStore: boolean = true;
  @Input() calculateCallStarted!: any;
  @Input() sendingParcel!: any;
  @Input() store: any;
  @Input() status: any;
  @Output() sendSelectedValue = new EventEmitter();
  public checkedValue: any = {};
  isdestination1: boolean = false;
  isdestination2: boolean = false;
  
  assetUrl = environment.assetsUrl;
  constructor(private ApiService: ApiService,
    
    ) {}

  ngOnInit(): void {
    // this.item = JSON.stringify(this.item)
    // console.log('ddd',this.store)
    if(this.item){
      const string = this.item.storeOrderStatus
      //this.item.storeOrderStatus = string.charAt(0).toUpperCase() + string.slice(1);

    }
  }
  checkSelected(r, u) {
    this.checkedValue = { event: r, id: u };
    this.sendSelectedValue.emit(this.checkedValue);
  }
  changeStatus(item) {
    console.log(item);
    item.statusReq = true
    item.errorMessage = ''
    item.successMessage = ''
    
    this.ApiService.executeupdateOrderStatus({
       clientJson:{
        msId:item.msId,
        orderId:item.showId,
        storeId:item.storeId,
        orderStatus:item.storeOrderStatus,
        store : this.store
      }
    }).subscribe({
      next: (data: any) => {
    item.statusReq = false
    if(data.errors.code === 0){
      item.successMessage = data.data[0][0].instruction;
    }else{
      console.log(data)
      item.errorMessage = data.errors.msg;

    }

      },
      error: (error:any) =>{
    item.statusReq = false

      }
    });
  }
  commentMsg: string = '';
  commentErrMsg: string = '';
  submitComment: boolean = false;
  comment:string='';
  addComment(){
      this.submitComment = true
      this.commentMsg = ''
      this.commentErrMsg = ''
     if(this.item.comment!=''){
      const actionRequest = {
        action:'UpdateStoreOrderInternalValues',
        msId:this.item.msId,
        storeId:this.item.storeId,
        comment: this.item.comment,
        type : "comment",
      }
      this.ApiService
      .executeRequest(actionRequest)
      .subscribe((response: ApiResponse) => {
          this.submitComment = false
          if(response.errors.code==0){
            this.commentMsg = response.data[0][0].instruction
          }else{
            this.commentErrMsg = response.errors.msg
          }
          setTimeout(()=>{
            this.commentMsg = ''
            this.commentErrMsg = ''
          },3000)

      })
    }
  }
}

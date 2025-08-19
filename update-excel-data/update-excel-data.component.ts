import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, Input, OnInit, PLATFORM_ID } from '@angular/core';
import $ from 'jquery'; 
import { FunctionsService } from 'src/app/services/functions.service';

@Component({
  selector: 'app-update-excel-data',
  templateUrl: './update-excel-data.component.html',
  styleUrls: ['./update-excel-data.component.scss'],
})
export class UpdateExcelDataComponent implements OnInit {
  @Input() excelData!: any;
  constructor(@Inject(PLATFORM_ID) private platformId: any,
  private functionsService: FunctionsService,
  ) {}
  showCountryTo:boolean = false; 
  countryShow:any = [];
  phoneShow:any = [];
  countryList:any = [];
  phoneShow2:any = [];
  countryIndex:any = { from: null, to: null };
  phoneIndex:any = { from: null, to: null };
  phoneIndex2:any = { from: null, to: null };
  async ngOnInit() {
    this.countryList = await this.functionsService.manageLoadJson(`/assets/country-phone-prefixes.json`,'country_phone_prifixes_json');
    this.bodyClickEvents();
    for (let counter = 1; counter <= this.excelData.length; counter++) {
      this.countryShow.push({ from: false, to: false });
      this.phoneShow.push({ from: false, to: false });
      this.phoneShow2.push({ from: false, to: false });
    }
  }
  assignCountry(country, id, index, type) {
    if (type == 'fromCountry') {
      this.excelData[index].clientJson.ShipDetails.Shipper.country =
        country.item.code;
    } else if (type == 'toCountry') {
      this.excelData[index].clientJson.ShipDetails.Recipient.country =
        country.item.code;
    } else if (type == 'fromPhone1') {
      this.excelData[index].clientJson.ShipDetails.Shipper.phonePrefix =
        country.item.dial_code;
    } else if (type == 'fromPhone2') {
      this.excelData[index].clientJson.ShipDetails.Shipper.phonePrefix2 =
        country.item.dial_code;
    } else if (type == 'toPhone1') {
      this.excelData[index].clientJson.ShipDetails.Recipient.phonePrefix =
        country.item.dial_code;
    }else if (type == 'toPhone2') {
      this.excelData[index].clientJson.ShipDetails.Recipient.phonePrefix2 =
        country.item.dial_code;
    }
    document.getElementById(id)?.classList.remove('show');
  }
  myFunction(msId, index, type) {
    this.countryIndex[type] = index;
    if (this.countryShow[index][type]) {
      this.countryShow[index][type] = false;
    } else {
      this.countryShow[index][type] = true;
    }
  }

  togglePhone(msId, index, type, phoneType) {
    if (phoneType == 'one') {
      if (this.phoneShow[index][type]) {
        this.phoneShow[index][type] = false;
      } else {
        this.phoneShow[index][type] = true;
      }
      this.phoneIndex[type] = index
    } else {
      if (this.phoneShow2[index][type]) {
        this.phoneShow2[index][type] = false;
      } else {
        this.phoneShow2[index][type] = true;
      }
      this.phoneIndex2[type] = index

    }
  }

  bodyClickEvents() {
    const self = this;
    if (isPlatformBrowser(this.platformId)) {
      $('body').on('click', () => {
        if (
          $('.from-country-' + this.countryIndex['from'] + ':hover').length ===
          0
        ) {
          document.getElementById('cr_1')?.classList.remove('fa-caret-up');
          this.resetFromCountry();
        }
        if (
          $('.to-country-' + this.countryIndex['to'] + ':hover').length === 0
        ) {
          document.getElementById('cr_1')?.classList.remove('fa-caret-up');
          this.resetToCountry();
        }
        if (
          $('.from-phone1-' + this.phoneIndex['from'] + ':hover').length === 0
        ) {
          document.getElementById('cr_1')?.classList.remove('fa-caret-up');
          this.resetFromPhone();
        }
        if (
          $('.from-phone2-' + this.phoneIndex2['from'] + ':hover').length === 0
        ) {
          document.getElementById('cr_1')?.classList.remove('fa-caret-up');
          this.resetFrom2Phone();
        }
        if (
          $('.to-phone1-' + this.phoneIndex['to'] + ':hover').length === 0
        ) {
          document.getElementById('cr_1')?.classList.remove('fa-caret-up');
          this.resetToPhone();
        }
        if (
          $('.to-phone2-' + this.phoneIndex2['to'] + ':hover').length === 0
        ) {
          document.getElementById('cr_1')?.classList.remove('fa-caret-up');
          this.resetTo2Phone();
        }

        if ($('.to-country:hover').length === 0) {
          $('#myDropdown2').removeClass('show');
          document.getElementById('cr_2')?.classList.remove('fa-caret-up');
        }
      });
    }
  }
  resetFromCountry() {
    this.countryShow.map((e) => {
      e.from = false;
    });
  }
  resetToCountry() {
    this.countryShow.map((e) => {
      e.to = false;
    });
  }
  resetFromPhone() {
    this.phoneShow.map((e) => {
      e.from = false;
    });
  }
  resetToPhone() {
    this.phoneShow.map((e) => {
      e.to = false;
    });
  }
  resetFrom2Phone() {
    this.phoneShow2.map((e) => {
      e.from = false;
    });
  }
  resetTo2Phone() {
    this.phoneShow2.map((e) => {
      e.to = false;
    });
  }
  getCountryFullName(code) {
    const country = this.countryList.filter((r) => {
      return r.code == code;
    });
    return country[0].name;
  }
}

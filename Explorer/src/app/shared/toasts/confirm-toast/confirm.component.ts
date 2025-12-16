import { Component, OnInit } from '@angular/core';
import { ConfirmService, ConfirmOptions } from '../confirm.service';

@Component({
    selector: 'app-confirm',
    templateUrl: './confirm.component.html',
    styleUrls: ['./confirm.component.css']
})
export class ConfirmComponent implements OnInit {
    visible = false;
    options!: ConfirmOptions & { resolve: (res: boolean) => void };

    constructor(private confirmService: ConfirmService) { }

    ngOnInit() {
        this.confirmService.confirm$.subscribe(opts => {
            this.options = opts;
            this.visible = true;
        });
    }

    confirm() {
        this.options.resolve(true);
        this.visible = false;
    }

    cancel() {
        this.options.resolve(false);
        this.visible = false;
    }
}

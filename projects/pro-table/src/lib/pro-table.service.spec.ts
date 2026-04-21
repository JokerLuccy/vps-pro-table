import { TestBed } from '@angular/core/testing';

import { ProTableService } from './pro-table.service';

describe('ProTableService', () => {
  let service: ProTableService;

  beforeEach(() => {
    TestBed.configureTestingModule({ teardown: { destroyAfterEach: false } });
    service = TestBed.inject(ProTableService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

package com.junsu.localfix.report;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AddressController {

    private final AddressService addressService;

    public AddressController(AddressService addressService) {
        this.addressService = addressService;
    }

    @GetMapping("/address")
    public String getAddress(
            @RequestParam Double lat,
            @RequestParam Double lng
    ) {

        return addressService.getAddress(lat, lng);

    }
}
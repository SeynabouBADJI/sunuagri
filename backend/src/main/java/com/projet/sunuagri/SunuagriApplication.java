package com.projet.sunuagri;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SunuagriApplication {

	public static void main(String[] args) {
		SpringApplication.run(SunuagriApplication.class, args);
	}

}

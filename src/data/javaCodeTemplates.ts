export interface JavaFile {
  name: string;
  path: string;
  content: string;
  language: string;
}

export interface ServiceCode {
  serviceId: string;
  serviceName: string;
  description: string;
  files: JavaFile[];
}

export const JAVA_MICROSERVICES_CODE: ServiceCode[] = [
  {
    serviceId: 'eureka-server',
    serviceName: 'Eureka Discovery Server',
    description: 'Spring Cloud Netflix Eureka Server for service registration and dynamic lookup.',
    files: [
      {
        name: 'EurekaServerApplication.java',
        path: 'eureka-server/src/main/java/com/cib/eureka/EurekaServerApplication.java',
        language: 'java',
        content: `package com.cib.eureka;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

/**
 * Enterprise Service Registry.
 * Coordinates all instances of CIB Microservices (Customer, Beneficiary, Fund Transfer, Approval).
 */
@SpringBootApplication
@EnableEurekaServer
public class EurekaServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(EurekaServerApplication.class, args);
    }
}`
      },
      {
        name: 'application.yml',
        path: 'eureka-server/src/main/resources/application.yml',
        language: 'yaml',
        content: `server:
  port: 8761

eureka:
  instance:
    hostname: localhost
  client:
    registerWithEureka: false
    fetchRegistry: false
    serviceUrl:
      defaultZone: http://\${eureka.instance.hostname}:\${server.port}/eureka/
  server:
    wait-time-in-ms-when-sync-empty: 0
    enable-self-preservation: false`
      }
    ]
  },
  {
    serviceId: 'api-gateway',
    serviceName: 'Spring Cloud API Gateway',
    description: 'Routing, rate limiting, and centralized security hub for all corporate microservices.',
    files: [
      {
        name: 'ApiGatewayApplication.java',
        path: 'api-gateway/src/main/java/com/cib/gateway/ApiGatewayApplication.java',
        language: 'java',
        content: `package com.cib.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class ApiGatewayApplication {
    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
}`
      },
      {
        name: 'application.yml',
        path: 'api-gateway/src/main/resources/application.yml',
        language: 'yaml',
        content: `server:
  port: 8080

spring:
  application:
    name: api-gateway
  cloud:
    gateway:
      discovery:
        locator:
          enabled: true
          lower-case-service-id: true
      routes:
        - id: customer-service
          uri: lb://customer-service
          predicates:
            - Path=/api/v1/customers/**, /api/v1/users/**
          filters:
            - StripPrefix=0
            
        - id: beneficiary-service
          uri: lb://beneficiary-service
          predicates:
            - Path=/api/v1/beneficiaries/**
          filters:
            - StripPrefix=0

        - id: fund-transfer-service
          uri: lb://fund-transfer-service
          predicates:
            - Path=/api/v1/transfers/**
          filters:
            - StripPrefix=0

        - id: approval-service
          uri: lb://approval-service
          predicates:
            - Path=/api/v1/approvals/**
          filters:
            - StripPrefix=0

eureka:
  client:
    serviceUrl:
      defaultZone: http://localhost:8761/eureka/`
      }
    ]
  },
  {
    serviceId: 'customer-service',
    serviceName: 'Customer Service',
    description: 'Manages corporate entities, multi-user accounts, and maker-checker assignments.',
    files: [
      {
        name: 'Customer.java',
        path: 'customer-service/src/main/java/com/cib/customer/entity/Customer.java',
        language: 'java',
        content: `package com.cib.customer.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "customers")
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_name", nullable = false, unique = true)
    private String companyName;

    @Column(name = "tax_id", nullable = false, unique = true)
    private String taxId;

    @Column(name = "status", nullable = false)
    private String status; // ACTIVE, SUSPENDED

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @CreatedBy
    @Column(name = "created_by")
    private String createdBy;

    @LastModifiedBy
    @Column(name = "updated_by")
    private String updatedBy;
}`
      },
      {
        name: 'User.java',
        path: 'customer-service/src/main/java/com/cib/customer/entity/User.java',
        language: 'java',
        content: `package com.cib.customer.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @Column(name = "username", nullable = false, unique = true)
    private String username;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "email", nullable = false, unique = true)
    private String email;

    @Column(name = "role", nullable = false)
    private String role; // MAKER, CHECKER

    @Column(name = "status", nullable = false)
    private String status; // ACTIVE, INACTIVE

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @CreatedBy
    @Column(name = "created_by")
    private String createdBy;

    @LastModifiedBy
    @Column(name = "updated_by")
    private String updatedBy;
}`
      },
      {
        name: 'CustomerController.java',
        path: 'customer-service/src/main/java/com/cib/customer/controller/CustomerController.java',
        language: 'java',
        content: `package com.cib.customer.controller;

import com.cib.customer.dto.ApiResponse;
import com.cib.customer.dto.CustomerDTO;
import com.cib.customer.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @PostMapping
    public ResponseEntity<ApiResponse<CustomerDTO>> createCustomer(@Valid @RequestBody CustomerDTO customerDTO) {
        CustomerDTO saved = customerService.createCustomer(customerDTO);
        return new ResponseEntity<>(
            ApiResponse.<CustomerDTO>builder()
                .success(true)
                .message("Corporate Customer created successfully")
                .data(saved)
                .build(),
            HttpStatus.CREATED
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CustomerDTO>> getCustomer(@PathVariable Long id) {
        CustomerDTO dto = customerService.getCustomerById(id);
        return ResponseEntity.ok(
            ApiResponse.<CustomerDTO>builder()
                .success(true)
                .message("Customer details retrieved successfully")
                .data(dto)
                .build()
        );
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CustomerDTO>>> getAllCustomers() {
        return ResponseEntity.ok(
            ApiResponse.<List<CustomerDTO>>builder()
                .success(true)
                .message("All customers retrieved successfully")
                .data(customerService.getAllCustomers())
                .build()
        );
    }
}`
      },
      {
        name: 'CustomerService.java',
        path: 'customer-service/src/main/java/com/cib/customer/service/CustomerService.java',
        language: 'java',
        content: `package com.cib.customer.service;

import com.cib.customer.dto.CustomerDTO;
import com.cib.customer.entity.Customer;
import com.cib.customer.exception.ResourceNotFoundException;
import com.cib.customer.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;

    @Transactional
    public CustomerDTO createCustomer(CustomerDTO dto) {
        Customer customer = Customer.builder()
                .companyName(dto.getCompanyName())
                .taxId(dto.getTaxId())
                .status("ACTIVE")
                .build();
        Customer saved = customerRepository.save(customer);
        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public CustomerDTO getCustomerById(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
        return mapToDTO(customer);
    }

    @Transactional(readOnly = true)
    public List<CustomerDTO> getAllCustomers() {
        return customerRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private CustomerDTO mapToDTO(Customer customer) {
        return CustomerDTO.builder()
                .id(customer.getId())
                .companyName(customer.getCompanyName())
                .taxId(customer.getTaxId())
                .status(customer.getStatus())
                .build();
    }
}`
      },
      {
        name: 'ApiResponse.java',
        path: 'customer-service/src/main/java/com/cib/customer/dto/ApiResponse.java',
        language: 'java',
        content: `package com.cib.customer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApiResponse<T> {
    private boolean success;
    private String message;
    private T data;
    private String errorCode;
}`
      }
    ]
  },
  {
    serviceId: 'beneficiary-service',
    serviceName: 'Beneficiary Service',
    description: 'Manages third-party payees, routing details, and status validation.',
    files: [
      {
        name: 'Beneficiary.java',
        path: 'beneficiary-service/src/main/java/com/cib/beneficiary/entity/Beneficiary.java',
        language: 'java',
        content: `package com.cib.beneficiary.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "beneficiaries", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"customer_id", "account_number"})
})
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Beneficiary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "account_number", nullable = false)
    private String accountNumber;

    @Column(name = "bank_name", nullable = false)
    private String bankName;

    @Column(name = "ifsc_code", nullable = false)
    private String ifscCode;

    @Column(name = "status", nullable = false)
    private String status; // ACTIVE, INACTIVE

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @CreatedBy
    @Column(name = "created_by")
    private String createdBy;

    @LastModifiedBy
    @Column(name = "updated_by")
    private String updatedBy;
}`
      },
      {
        name: 'BeneficiaryController.java',
        path: 'beneficiary-service/src/main/java/com/cib/beneficiary/controller/BeneficiaryController.java',
        language: 'java',
        content: `package com.cib.beneficiary.controller;

import com.cib.beneficiary.dto.ApiResponse;
import com.cib.beneficiary.dto.BeneficiaryDTO;
import com.cib.beneficiary.service.BeneficiaryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/beneficiaries")
@RequiredArgsConstructor
public class BeneficiaryController {

    private final BeneficiaryService beneficiaryService;

    @PostMapping
    public ResponseEntity<ApiResponse<BeneficiaryDTO>> create(@Valid @RequestBody BeneficiaryDTO dto) {
        BeneficiaryDTO created = beneficiaryService.createBeneficiary(dto);
        return new ResponseEntity<>(
            ApiResponse.<BeneficiaryDTO>builder()
                .success(true)
                .message("Beneficiary registered successfully")
                .data(created)
                .build(),
            HttpStatus.CREATED
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BeneficiaryDTO>> get(@PathVariable Long id) {
        return ResponseEntity.ok(
            ApiResponse.<BeneficiaryDTO>builder()
                .success(true)
                .message("Beneficiary details retrieved")
                .data(beneficiaryService.getById(id))
                .build()
        );
    }

    @GetMapping("/validate/{id}")
    public ResponseEntity<ApiResponse<Boolean>> validateBeneficiary(@PathVariable Long id) {
        boolean isValid = beneficiaryService.isValidForTransfer(id);
        return ResponseEntity.ok(
            ApiResponse.<Boolean>builder()
                .success(isValid)
                .message(isValid ? "Beneficiary is ACTIVE and valid for transfer" : "Beneficiary is INACTIVE or non-existent")
                .data(isValid)
                .build()
        );
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse<List<BeneficiaryDTO>>> getByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(
            ApiResponse.<List<BeneficiaryDTO>>builder()
                .success(true)
                .message("Beneficiary list retrieved")
                .data(beneficiaryService.getByCustomer(customerId))
                .build()
        );
    }
}`
      },
      {
        name: 'BeneficiaryService.java',
        path: 'beneficiary-service/src/main/java/com/cib/beneficiary/service/BeneficiaryService.java',
        language: 'java',
        content: `package com.cib.beneficiary.service;

import com.cib.beneficiary.dto.BeneficiaryDTO;
import com.cib.beneficiary.entity.Beneficiary;
import com.cib.beneficiary.exception.ResourceNotFoundException;
import com.cib.beneficiary.repository.BeneficiaryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BeneficiaryService {

    private final BeneficiaryRepository beneficiaryRepository;

    @Transactional
    public BeneficiaryDTO createBeneficiary(BeneficiaryDTO dto) {
        // Prevent duplicate beneficiary account under same customer
        beneficiaryRepository.findByCustomerIdAndAccountNumber(dto.getCustomerId(), dto.getAccountNumber())
            .ifPresent(b -> {
                throw new IllegalArgumentException("Beneficiary with this account number already exists for this corporate account");
            });

        Beneficiary beneficiary = Beneficiary.builder()
                .customerId(dto.getCustomerId())
                .name(dto.getName())
                .accountNumber(dto.getAccountNumber())
                .bankName(dto.getBankName())
                .ifscCode(dto.getIfscCode())
                .status("ACTIVE") // Defaulting to ACTIVE upon registration
                .build();
                
        Beneficiary saved = beneficiaryRepository.save(beneficiary);
        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public BeneficiaryDTO getById(Long id) {
        Beneficiary b = beneficiaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found"));
        return mapToDTO(b);
    }

    @Transactional(readOnly = true)
    public boolean isValidForTransfer(Long id) {
        return beneficiaryRepository.findById(id)
                .map(b -> "ACTIVE".equals(b.getStatus()))
                .orElse(false);
    }

    @Transactional(readOnly = true)
    public List<BeneficiaryDTO> getByCustomer(Long customerId) {
        return beneficiaryRepository.findByCustomerId(customerId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private BeneficiaryDTO mapToDTO(Beneficiary b) {
        return BeneficiaryDTO.builder()
                .id(b.getId())
                .customerId(b.getCustomerId())
                .name(b.getName())
                .accountNumber(b.getAccountNumber())
                .bankName(b.getBankName())
                .ifscCode(b.getIfscCode())
                .status(b.getStatus())
                .build();
    }
}`
      }
    ]
  },
  {
    serviceId: 'fund-transfer-service',
    serviceName: 'Fund Transfer Service',
    description: 'Orchestrates transfers, validates against third-party rules, and triggers Maker workflows.',
    files: [
      {
        name: 'Transfer.java',
        path: 'fund-transfer-service/src/main/java/com/cib/transfer/entity/Transfer.java',
        language: 'java',
        content: `package com.cib.transfer.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transfers")
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transfer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @Column(name = "initiated_by_user_id", nullable = false)
    private Long initiatedByUserId;

    @Column(name = "beneficiary_id", nullable = false)
    private Long beneficiaryId;

    @Column(name = "amount", nullable = false)
    private BigDecimal amount;

    @Column(name = "currency", nullable = false)
    private String currency;

    @Column(name = "remarks")
    private String remarks;

    @Column(name = "status", nullable = false)
    private String status; // DRAFT, PENDING_APPROVAL, APPROVED, REJECTED, EXECUTED, SENT_BACK

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @CreatedBy
    @Column(name = "created_by")
    private String createdBy;

    @LastModifiedBy
    @Column(name = "updated_by")
    private String updatedBy;
}`
      },
      {
        name: 'BeneficiaryFeignClient.java',
        path: 'fund-transfer-service/src/main/java/com/cib/transfer/client/BeneficiaryFeignClient.java',
        language: 'java',
        content: `package com.cib.transfer.client;

import com.cib.transfer.dto.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * OpenFeign Client communicating via Eureka Registry.
 * Resolves beneficiary-service dynamically and verifies active status.
 */
@FeignClient(name = "beneficiary-service", path = "/api/v1/beneficiaries")
public interface BeneficiaryFeignClient {

    @GetMapping("/validate/{id}")
    ApiResponse<Boolean> validateBeneficiary(@PathVariable("id") Long id);
}`
      },
      {
        name: 'ApprovalFeignClient.java',
        path: 'fund-transfer-service/src/main/java/com/cib/transfer/client/ApprovalFeignClient.java',
        language: 'java',
        content: `package com.cib.transfer.client;

import com.cib.transfer.dto.ApiResponse;
import com.cib.transfer.dto.ApprovalRequestDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * Feign client to trigger the multi-level checker approval chain.
 */
@FeignClient(name = "approval-service", path = "/api/v1/approvals")
public interface ApprovalFeignClient {

    @PostMapping("/initiate")
    ApiResponse<ApprovalRequestDTO> initiateApproval(@RequestBody ApprovalRequestDTO approvalRequest);
}`
      },
      {
        name: 'TransferService.java',
        path: 'fund-transfer-service/src/main/java/com/cib/transfer/service/TransferService.java',
        language: 'java',
        content: `package com.cib.transfer.service;

import com.cib.transfer.client.ApprovalFeignClient;
import com.cib.transfer.client.BeneficiaryFeignClient;
import com.cib.transfer.dto.ApiResponse;
import com.cib.transfer.dto.ApprovalRequestDTO;
import com.cib.transfer.dto.TransferDTO;
import com.cib.transfer.entity.Transfer;
import com.cib.transfer.exception.BusinessValidationException;
import com.cib.transfer.repository.TransferRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class TransferService {

    private final TransferRepository transferRepository;
    private final BeneficiaryFeignClient beneficiaryFeignClient;
    private final ApprovalFeignClient approvalFeignClient;

    @Transactional
    public TransferDTO initiateTransfer(TransferDTO dto) {
        // 1. Validate Beneficiary Status via OpenFeign Client
        ApiResponse<Boolean> validationResp = beneficiaryFeignClient.validateBeneficiary(dto.getBeneficiaryId());
        if (validationResp == null || !Boolean.TRUE.equals(validationResp.getData())) {
            throw new BusinessValidationException("Transfer execution blocked: Beneficiary is INACTIVE or Invalid");
        }

        // 2. Persist Transfer Request in PENDING_APPROVAL status
        Transfer transfer = Transfer.builder()
                .customerId(dto.getCustomerId())
                .initiatedByUserId(dto.getInitiatedByUserId())
                .beneficiaryId(dto.getBeneficiaryId())
                .amount(dto.getAmount())
                .currency(dto.getCurrency())
                .remarks(dto.getRemarks())
                .status("PENDING_APPROVAL")
                .build();

        Transfer saved = transferRepository.save(transfer);

        // 3. Register the Pending Approval task with the Approval Service via OpenFeign
        ApprovalRequestDTO approvalDTO = ApprovalRequestDTO.builder()
                .transferId(saved.getId())
                .remarks("Awaiting review from corporate checker")
                .status("PENDING")
                .build();
        
        approvalFeignClient.initiateApproval(approvalDTO);

        return mapToDTO(saved);
    }

    @Transactional
    public void updateTransferStatus(Long id, String status) {
        Transfer transfer = transferRepository.findById(id)
                .orElseThrow(() -> new BusinessValidationException("Transfer record missing: ID " + id));
        transfer.setStatus(status);
        transferRepository.save(transfer);
    }

    private TransferDTO mapToDTO(Transfer t) {
        return TransferDTO.builder()
                .id(t.getId())
                .customerId(t.getCustomerId())
                .initiatedByUserId(t.getInitiatedByUserId())
                .beneficiaryId(t.getBeneficiaryId())
                .amount(t.getAmount())
                .currency(t.getCurrency())
                .remarks(t.getRemarks())
                .status(t.getStatus())
                .createdAt(t.getCreatedAt())
                .build();
    }
}`
      }
    ]
  },
  {
    serviceId: 'approval-service',
    serviceName: 'Approval & Audit Service',
    description: 'Implements the core maker-checker gatekeeping workflow, audit logs, and status state machine.',
    files: [
      {
        name: 'ApprovalRequest.java',
        path: 'approval-service/src/main/java/com/cib/approval/entity/ApprovalRequest.java',
        language: 'java',
        content: `package com.cib.approval.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "approval_requests")
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApprovalRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "transfer_id", nullable = false)
    private Long transferId;

    @Column(name = "status", nullable = false)
    private String status; // PENDING, APPROVED, REJECTED, SENT_BACK

    @Column(name = "remarks")
    private String remarks;

    @Column(name = "checker_user_id")
    private Long checkerUserId;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "processed_at")
    private LocalDateTime processedAt;
}`
      },
      {
        name: 'ApprovalHistory.java',
        path: 'approval-service/src/main/java/com/cib/approval/entity/ApprovalHistory.java',
        language: 'java',
        content: `package com.cib.approval.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Enterprise Audit Trail.
 * Records every workflow step, state change, and action notes.
 */
@Entity
@Table(name = "approval_history")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApprovalHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "transfer_id", nullable = false)
    private Long transferId;

    @Column(name = "action_by_user_id", nullable = false)
    private Long actionByUserId;

    @Column(name = "action", nullable = false)
    private String action; // CREATE, APPROVE, REJECT, SEND_BACK

    @Column(name = "old_status", nullable = false)
    private String oldStatus;

    @Column(name = "new_status", nullable = false)
    private String newStatus;

    @Column(name = "remarks")
    private String remarks;

    @Column(name = "timestamp", nullable = false)
    private LocalDateTime timestamp;
}`
      },
      {
        name: 'ApprovalService.java',
        path: 'approval-service/src/main/java/com/cib/approval/service/ApprovalService.java',
        language: 'java',
        content: `package com.cib.approval.service;

import com.cib.approval.dto.ApprovalActionRequest;
import com.cib.approval.entity.ApprovalHistory;
import com.cib.approval.entity.ApprovalRequest;
import com.cib.approval.exception.InvalidWorkflowException;
import com.cib.approval.repository.ApprovalHistoryRepository;
import com.cib.approval.repository.ApprovalRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ApprovalService {

    private final ApprovalRequestRepository approvalRequestRepository;
    private final ApprovalHistoryRepository historyRepository;

    @Transactional
    public void processApproval(Long id, ApprovalActionRequest actionRequest) {
        ApprovalRequest req = approvalRequestRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Approval task not found with ID: " + id));

        // State Machine validation
        if (!"PENDING".equalsIgnoreCase(req.getStatus())) {
            throw new InvalidWorkflowException("Invalid Transition: Task has already been processed with status: " + req.getStatus());
        }

        String oldStatus = req.getStatus();
        String action = actionRequest.getAction(); // APPROVE, REJECT, SEND_BACK
        String newStatus;

        if ("APPROVE".equalsIgnoreCase(action)) {
            newStatus = "APPROVED";
        } else if ("REJECT".equalsIgnoreCase(action)) {
            newStatus = "REJECTED";
        } else if ("SEND_BACK".equalsIgnoreCase(action)) {
            newStatus = "SENT_BACK";
        } else {
            throw new IllegalArgumentException("Unsupported action: " + action);
        }

        // 1. Update task record
        req.setStatus(newStatus);
        req.setRemarks(actionRequest.getRemarks());
        req.setCheckerUserId(actionRequest.getCheckerUserId());
        req.setProcessedAt(LocalDateTime.now());
        approvalRequestRepository.save(req);

        // 2. Append to immutable global audit logs
        ApprovalHistory history = ApprovalHistory.builder()
                .transferId(req.getTransferId())
                .actionByUserId(actionRequest.getCheckerUserId())
                .action(action)
                .oldStatus(oldStatus)
                .newStatus(newStatus)
                .remarks(actionRequest.getRemarks())
                .timestamp(LocalDateTime.now())
                .build();
        historyRepository.save(history);

        // 3. Note: In actual production environment, you would emit an event or call
        // Fund Transfer service to finalize the balance deduction and release funds.
    }
}`
      }
    ]
  }
];

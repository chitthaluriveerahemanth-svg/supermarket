package com.kirana.shop.service;

import com.kirana.shop.dto.ProductRequest;
import com.kirana.shop.exception.BadRequestException;
import com.kirana.shop.exception.ResourceNotFoundException;
import com.kirana.shop.model.Product;
import com.kirana.shop.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    public List<Product> searchProducts(String query) {
        if (query == null || query.isBlank()) {
            return productRepository.findAll();
        }
        return productRepository.findByNameContainingIgnoreCaseOrCategoryContainingIgnoreCase(query, query);
    }

    public List<Product> getLowStockProducts() {
        return productRepository.findLowStockProducts();
    }

    public List<String> getCategories() {
        return productRepository.findDistinctCategories();
    }

    @Transactional
    public Product createProduct(ProductRequest request) {
        if (request.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Product price must be greater than zero");
        }
        if (request.getQuantity() < 0) {
            throw new BadRequestException("Stock quantity cannot be negative");
        }
        if (request.getMinimumStock() < 0) {
            throw new BadRequestException("Minimum stock threshold cannot be negative");
        }

        Product product = new Product(
                request.getName(),
                request.getCategory(),
                request.getPrice(),
                request.getQuantity(),
                request.getMinimumStock(),
                request.getUnit(),
                request.getBarcode(),
                request.getDescription()
        );

        return productRepository.save(product);
    }

    @Transactional
    public Product updateProduct(Long id, ProductRequest request) {
        Product product = getProductById(id);

        if (request.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Product price must be greater than zero");
        }
        if (request.getQuantity() < 0) {
            throw new BadRequestException("Stock quantity cannot be negative");
        }
        if (request.getMinimumStock() < 0) {
            throw new BadRequestException("Minimum stock threshold cannot be negative");
        }

        product.setName(request.getName());
        product.setCategory(request.getCategory());
        product.setPrice(request.getPrice());
        product.setQuantity(request.getQuantity());
        product.setMinimumStock(request.getMinimumStock());
        product.setUnit(request.getUnit());
        product.setBarcode(request.getBarcode());
        product.setDescription(request.getDescription());

        return productRepository.save(product);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        productRepository.delete(product);
    }
}
